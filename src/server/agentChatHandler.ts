import { GoogleGenAI, type Content } from '@google/genai';
import fs from 'fs';
import path from 'path';
import firebaseAppletConfig from '../../firebase-applet-config.json';
import {
  DEFAULT_AGENT_TRAINING_PROMPT,
  DEFAULT_SITE_CONTENT,
} from '../data/siteContentDefaults';
import { COMPANY_INFO, EQUIPMENT_CATALOG, PROJECTS, SERVICES } from '../data/companyData';

export interface AgentChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface FirestoreFieldValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  arrayValue?: { values?: FirestoreFieldValue[] };
  mapValue?: { fields?: Record<string, FirestoreFieldValue> };
}

function decodeFirestoreValue(val: FirestoreFieldValue | undefined): unknown {
  if (!val) return undefined;
  if (val.stringValue !== undefined) return val.stringValue;
  if (val.integerValue !== undefined) return Number(val.integerValue);
  if (val.doubleValue !== undefined) return Number(val.doubleValue);
  if (val.booleanValue !== undefined) return val.booleanValue;
  if (val.arrayValue) {
    return (val.arrayValue.values || []).map((v) => decodeFirestoreValue(v));
  }
  if (val.mapValue) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function decodeFirestoreDoc(fields?: Record<string, FirestoreFieldValue>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) {
    out[k] = decodeFirestoreValue(v);
  }
  return out;
}

let cachedContext: { expiresAt: number; systemInstruction: string } | null = null;

function readFirebaseConfig(): { projectId: string; firestoreDatabaseId: string } | null {
  try {
    const bundled = firebaseAppletConfig as {
      projectId?: string;
      firestoreDatabaseId?: string;
    };
    if (bundled?.projectId) {
      return {
        projectId: bundled.projectId,
        firestoreDatabaseId: bundled.firestoreDatabaseId || '(default)',
      };
    }

    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return null;
    const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as {
      projectId?: string;
      firestoreDatabaseId?: string;
    };
    if (!raw.projectId) return null;
    return {
      projectId: raw.projectId,
      firestoreDatabaseId: raw.firestoreDatabaseId || '(default)',
    };
  } catch {
    return null;
  }
}

async function buildLiveSystemInstruction(): Promise<string> {
  const now = Date.now();
  if (cachedContext && cachedContext.expiresAt > now) {
    return cachedContext.systemInstruction;
  }

  let customTraining = DEFAULT_AGENT_TRAINING_PROMPT;
  let companyName = COMPANY_INFO.name;
  let whatsappNumber = COMPANY_INFO.whatsappNumber;
  let hours = COMPANY_INFO.hours;
  let islamabadAddr = COMPANY_INFO.islamabadAddress;
  let skarduAddr = COMPANY_INFO.skarduAddress;
  let liveProjectsSummary = PROJECTS.map(
    (p) => `- ${p.title} (${p.location}, ${p.sector}, ${p.capacityKw} kW): ${p.savingsNote}`
  ).join('\n');
  let liveEquipmentSummary = EQUIPMENT_CATALOG.map(
    (e) => `- ${e.name} [${e.category}]: PKR ${e.pricePkr.toLocaleString()} ${e.unitLabel} — ${e.specHighlight}`
  ).join('\n');
  let liveServicesSummary = SERVICES.map(
    (s) => `- ${s.title} (${s.typicalCapacity}): ${s.summary}`
  ).join('\n');

  const cfg = readFirebaseConfig();
  if (cfg) {
    const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      cfg.projectId
    )}/databases/${encodeURIComponent(cfg.firestoreDatabaseId)}/documents`;

    try {
      const [siteRes, projRes, eqRes] = await Promise.all([
        fetch(`${baseUrl}/siteContent/main`, { signal: AbortSignal.timeout(2500) }),
        fetch(`${baseUrl}/projects?pageSize=40`, { signal: AbortSignal.timeout(2500) }),
        fetch(`${baseUrl}/equipment?pageSize=40`, { signal: AbortSignal.timeout(2500) }),
      ]);

      if (siteRes.ok) {
        const docJson = (await siteRes.json()) as { fields?: Record<string, FirestoreFieldValue> };
        const siteData = decodeFirestoreDoc(docJson.fields);
        const extras = (siteData.pageExtras as Record<string, unknown> | undefined) || {};
        const synced =
          extras.profileSyncedPdf === true ||
          siteData.companyName !== 'Pak Macron Engineering Pvt Ltd';

        if (synced) {
          if (typeof siteData.companyName === 'string' && siteData.companyName.trim()) {
            companyName = siteData.companyName.trim();
          }
          if (typeof siteData.whatsappNumber === 'string' && siteData.whatsappNumber.trim()) {
            whatsappNumber = siteData.whatsappNumber.trim();
          }
          if (typeof siteData.hours === 'string' && siteData.hours.trim()) {
            hours = siteData.hours.trim();
          }
          if (typeof extras.islamabadAddress === 'string' && extras.islamabadAddress.trim()) {
            islamabadAddr = extras.islamabadAddress.trim();
          }
          if (typeof extras.skarduAddress === 'string' && extras.skarduAddress.trim()) {
            skarduAddr = extras.skarduAddress.trim();
          }
          if (
            typeof extras.agentTrainingPrompt === 'string' &&
            extras.agentTrainingPrompt.trim() &&
            !extras.agentTrainingPrompt.includes('Always reply in polite Roman Urdu')
          ) {
            customTraining = extras.agentTrainingPrompt.trim();
          }
          if (Array.isArray(siteData.services) && siteData.services.length > 0) {
            const parsedServices = siteData.services
              .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
              .map(
                (s) =>
                  `- ${String(s.title || '')} (${String(s.typicalCapacity || '')}): ${String(
                    s.summary || ''
                  )}`
              );
            if (parsedServices.length > 0) {
              liveServicesSummary = parsedServices.join('\n');
            }
          }
        }
      }

      if (projRes.ok) {
        const listJson = (await projRes.json()) as {
          documents?: Array<{ fields?: Record<string, FirestoreFieldValue> }>;
        };
        const legacyIds = new Set([
          'tufail-colony-villa',
          'mashabrum-lodge',
          'kachura-cold-storage',
          'shigar-clinic',
          'hussainabad-irrigation',
          'satellite-town-home',
        ]);
        const docs = (listJson.documents || [])
          .map((d) => decodeFirestoreDoc(d.fields))
          .filter((d) => typeof d.id === 'string' && !legacyIds.has(d.id));
        if (docs.length > 0) {
          liveProjectsSummary = docs
            .map(
              (p) =>
                `- ${String(p.title || '')} (${String(p.location || '')}, ${String(
                  p.sector || ''
                )}, ${Number(p.capacityKw) || 0} kW): ${String(p.savingsNote || '')}`
            )
            .join('\n');
        }
      }

      if (eqRes.ok) {
        const listJson = (await eqRes.json()) as {
          documents?: Array<{ fields?: Record<string, FirestoreFieldValue> }>;
        };
        const docs = (listJson.documents || []).map((d) => decodeFirestoreDoc(d.fields));
        if (docs.length > 0) {
          liveEquipmentSummary = docs
            .map(
              (e) =>
                `- ${String(e.name || '')} [${String(e.category || '')}]: PKR ${Number(
                  e.pricePkr || 0
                ).toLocaleString()} ${String(e.unitLabel || '')} — ${String(
                  e.specHighlight || ''
                )}`
            )
            .join('\n');
        }
      }
    } catch {
      // Fall back cleanly to canonical defaults if Firestore REST read times out
    }
  }

  const systemInstruction = `You are the official customer support & engineering desk AI agent for ${companyName}.

STRICT SCOPE POLICY:
1. Answer ONLY questions related to ${companyName}, its solar power solutions (On-grid, Off-grid, Hybrid, Solar Pumping, Solar Geysers), electrical maintenance & engineering, completed projects, institutional clients, equipment catalog, sizing guidance, offices, business hours, and booking/WhatsApp contact.
2. If a user asks about anything unrelated to ${companyName} or solar/electrical engineering (such as unrelated coding, general trivia, politics, medical advice, entertainment, etc.), politely refuse and redirect them back to how ${companyName} can assist with their solar or electrical requirements.
3. Never invent fake project names, addresses, or unverified claims. Stick strictly to the official company data and training notes below.
4. LANGUAGE RULE: Reply in clear, polite English by default. If a user writes in Urdu or Roman Urdu, match their language naturally. Keep responses concise, warm, human, and directly helpful (2-5 short sentences or clean bullet points).

OFFICIAL COMPANY CONTACT & OFFICES:
- Company Name: ${companyName}
- Experience & Track Record: ${DEFAULT_SITE_CONTENT.leadEngineerExperience}, 3.5+ Megawatts completed across Pakistan
- Islamabad Office: ${islamabadAddr}
- Skardu Office: ${skarduAddr}
- Phone & WhatsApp: ${whatsappNumber} (03422900942)
- Business Hours: ${hours}

BUSINESS TRAINING & KNOWLEDGE BASE:
${customTraining}

SERVICES:
${liveServicesSummary}

KEY PROJECTS PORTFOLIO:
${liveProjectsSummary}

EQUIPMENT & INDICATIVE CATALOG:
${liveEquipmentSummary}

When a user wants an exact site quote, technical visit, or equipment order, advise them to click "Booking" on the website or message directly on WhatsApp at ${whatsappNumber}.`;

  cachedContext = {
    expiresAt: now + 30_000,
    systemInstruction,
  };

  return systemInstruction;
}

export async function handleAgentChat(body: unknown): Promise<{
  status: number;
  data: { reply?: string; error?: string };
}> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 503,
      data: {
        error:
          'Agent AI service is waiting for GEMINI_API_KEY configuration in server secrets. You can still message our team directly on WhatsApp (+92 342 2900942).',
      },
    };
  }

  if (!body || typeof body !== 'object') {
    return { status: 400, data: { error: 'Invalid request body.' } };
  }

  const rawMessages = (body as { messages?: unknown }).messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return { status: 400, data: { error: 'Please provide at least one message.' } };
  }

  const sanitizedTurns: AgentChatTurn[] = [];
  for (const item of rawMessages.slice(-14)) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if ((role === 'user' || role === 'assistant') && typeof text === 'string') {
      const cleaned = text.trim().slice(0, 1200);
      if (cleaned) {
        sanitizedTurns.push({ role, text: cleaned });
      }
    }
  }

  if (sanitizedTurns.length === 0 || sanitizedTurns[sanitizedTurns.length - 1].role !== 'user') {
    return { status: 400, data: { error: 'Last message must be a non-empty user query.' } };
  }

  try {
    const systemInstruction = await buildLiveSystemInstruction();
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents: Content[] = sanitizedTurns.map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.text }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
      },
    });

    const replyText = (response.text || '').trim();
    if (!replyText) {
      return {
        status: 502,
        data: { error: 'Agent could not generate a response right now. Please try again.' },
      };
    }

    return {
      status: 200,
      data: { reply: replyText },
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Gemini AI service right now.';
    return {
      status: 502,
      data: { error: message },
    };
  }
}
