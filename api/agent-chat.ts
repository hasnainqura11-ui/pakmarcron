import { GoogleGenAI, type Content } from '@google/genai';
import fs from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import path from 'path';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
  method?: string;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
}

interface AgentChatTurn {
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

const MAX_BODY_BYTES = 100 * 1024;

const FALLBACK_FIREBASE_CFG = {
  projectId: 'gen-lang-client-0236623573',
  firestoreDatabaseId: 'ai-studio-pakmacronenginee-5ccedc96-2ba3-4a44-828a-776a0bbf2d48',
};

const DEFAULT_TRAINING_PROMPT = `Official Business Profile — Pak Macron Engineering Services Pvt. Ltd.:
- Overview: Leading provider of solar energy and electrical engineering solutions in Pakistan with 8+ years of industry experience and more than 3.5 Megawatts (3.5+ MW) of completed installations nationwide.
- Core Expertise:
  1. Solar Power Solutions (On-grid, Off-grid, and Hybrid)
  2. Solar Pumping Systems & Solar Geysers
  3. Electrical System Maintenance & Engineering (including term contracts & fire alarm systems)
  4. Project Design, Implementation, and After-Sales Support
- Offices & Contact:
  - Islamabad Office: Plaza Road E, Naval Anchorage, Islamabad
  - Skardu Office: Near BMC Hotel, College Road, Skardu
  - Official Contact / WhatsApp: 03422900942 (+92 342 2900942)
  - Hours: 9:00 AM – 5:00 PM (Mon – Sat)
- Key Clients & Completed Projects (3.5+ MW Total):
  - Embassy of Korea, Diplomatic Enclave Islamabad: 250 kW Solar On-Grid System
  - PAF Base Qadri Skardu: 331 kW + 180 kW Solar Hybrid Systems
  - Joint Staff (JS) Headquarters, Chaklala Garrison Rawalpindi: 170 kW + 100 kW Solar Hybrid Systems + Term Electrical Maintenance Contract
  - HBL Microfinance Bank: 12 kW Solar Hybrid across 200+ branches nationwide, 40 kW at Daroghywal Lahore & Multan branches, 20 kW On-Grid across 10 branches
  - HBL Foundation, Defence Head Office Islamabad, Uswa Education System
  - New International Airport Islamabad: RRB & RTC Tower installation & commissioning
  - 323 Brigade Siachen Khaplu: 55 kW (50 HP) Solar Pumping System
  - NLI Centre Bonji: Maintenance of 100 kW Solar Hybrid System
  - APS Gilgit: 50 kW Solar Hybrid System
  - RHQ Hospital Skardu (30 kW Hybrid), Chief Court Skardu (20 kW Hybrid), Cadet College Skardu (20 kW / 20 HP Pump), Abdullah Hospital Skardu (12 kW Hybrid)
  - Avari Hotel Skardu: Complete Fire Alarm System installation & commissioning
  - PAF Risalpure (Solar Geyser), FCNA Gilgit (10 kW Pump), IFAD Khaplu & Gilgit (10 kW / 10 HP Pump), Hostel funded by German NGO (20 kW), Bani Gala Islamabad (20 kW), Model School Madina Colony (14 kW), Madina Colony Skardu (3 kW × 5 Solar Pumping).`;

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

function readFirebaseConfig(): { projectId: string; firestoreDatabaseId: string } {
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as {
        projectId?: string;
        firestoreDatabaseId?: string;
      };
      if (raw.projectId) {
        return {
          projectId: raw.projectId,
          firestoreDatabaseId: raw.firestoreDatabaseId || '(default)',
        };
      }
    }
  } catch {
    // Fall back to canonical config below
  }
  return FALLBACK_FIREBASE_CFG;
}

let cachedContext: { expiresAt: number; systemInstruction: string } | null = null;

async function buildLiveSystemInstruction(): Promise<string> {
  const now = Date.now();
  if (cachedContext && cachedContext.expiresAt > now) {
    return cachedContext.systemInstruction;
  }

  let customTraining = DEFAULT_TRAINING_PROMPT;
  let companyName = 'Pak Macron Engineering Services Pvt. Ltd.';
  let whatsappNumber = '+92 342 2900942';
  let hours = '9:00 AM – 5:00 PM (Mon – Sat)';
  let islamabadAddr = 'Plaza Road E, Naval Anchorage, Islamabad';
  let skarduAddr = 'Near BMC Hotel, College Road, Skardu';
  let liveProjectsSummary = '';
  let liveServicesSummary = '';
  let liveEquipmentSummary = '';

  const cfg = readFirebaseConfig();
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

  const systemInstruction = `You are the official customer support & engineering desk AI agent for ${companyName}.

STRICT SCOPE POLICY:
1. Answer ONLY questions related to ${companyName}, its solar power solutions (On-grid, Off-grid, Hybrid, Solar Pumping, Solar Geysers), electrical maintenance & engineering, completed projects, institutional clients, equipment catalog, sizing guidance, offices, business hours, and booking/WhatsApp contact.
2. If a user asks about anything unrelated to ${companyName} or solar/electrical engineering (such as unrelated coding, general trivia, politics, medical advice, entertainment, etc.), politely refuse and redirect them back to how ${companyName} can assist with their solar or electrical requirements.
3. Never invent fake project names, addresses, or unverified claims. Stick strictly to the official company data and training notes below.
4. LANGUAGE RULE: Reply in clear, polite English by default. If a user writes in Urdu or Roman Urdu, match their language naturally. Keep responses concise, warm, human, and directly helpful (2-5 short sentences or clean bullet points).

OFFICIAL COMPANY CONTACT & OFFICES:
- Company Name: ${companyName}
- Experience & Track Record: 8+ Years Experience, 3.5+ Megawatts completed across Pakistan
- Islamabad Office: ${islamabadAddr}
- Skardu Office: ${skarduAddr}
- Phone & WhatsApp: ${whatsappNumber} (03422900942)
- Business Hours: ${hours}

BUSINESS TRAINING & KNOWLEDGE BASE:
${customTraining}
${liveServicesSummary ? `\nSERVICES:\n${liveServicesSummary}` : ''}
${liveProjectsSummary ? `\nLIVE PROJECTS PORTFOLIO:\n${liveProjectsSummary}` : ''}
${liveEquipmentSummary ? `\nLIVE EQUIPMENT CATALOG:\n${liveEquipmentSummary}` : ''}

When a user wants an exact site quote, technical visit, or equipment order, advise them to click "Booking" on the website or message directly on WhatsApp at ${whatsappNumber}.`;

  cachedContext = {
    expiresAt: now + 30_000,
    systemInstruction,
  };

  return systemInstruction;
}

async function readJsonBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body);
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    totalBytes += buf.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error('Request payload too large.');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf-8').trim();
  return raw ? JSON.parse(raw) : null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({
      error:
        'Agent AI service is waiting for GEMINI_API_KEY configuration in server secrets. You can still message our team directly on WhatsApp (+92 342 2900942).',
    });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON payload.';
    res.status(400).json({ error: message });
    return;
  }

  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Invalid request body.' });
    return;
  }

  const rawMessages = (body as { messages?: unknown }).messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    res.status(400).json({ error: 'Please provide at least one message.' });
    return;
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
    res.status(400).json({ error: 'Last message must be a non-empty user query.' });
    return;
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
      res.status(502).json({
        error: 'Agent could not generate a response right now. Please try again.',
      });
      return;
    }

    res.status(200).json({ reply: replyText });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Gemini AI service right now.';
    res.status(502).json({ error: message });
  }
}
