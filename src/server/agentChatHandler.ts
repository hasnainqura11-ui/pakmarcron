import { GoogleGenAI, type Content } from '@google/genai';
import {
  DEFAULT_AGENT_TRAINING_PROMPT,
  DEFAULT_SITE_CONTENT,
} from '../data/siteContentDefaults';
import { COMPANY_INFO, EQUIPMENT_CATALOG, PROJECTS, SERVICES } from '../data/companyData';

export interface AgentChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

let cachedContext: { expiresAt: number; systemInstruction: string } | null = null;

const PUBLIC_SUPABASE_URL = 'https://sqlzmrheoyiuelzjgkfh.supabase.co';
const PUBLIC_SUPABASE_KEY = 'sb_publishable_K4g-9LnhVWEtaqUR5CLTbQ_OpmqpdF6';

function readSupabaseRestConfig(): { url: string; anonKey: string } | null {
  const url = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || PUBLIC_SUPABASE_URL)
    .trim()
    .replace(/\/+$/, '');
  const anonKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    PUBLIC_SUPABASE_KEY
  ).trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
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

  const cfg = readSupabaseRestConfig();
  if (cfg) {
    const headers: Record<string, string> = {
      apikey: cfg.anonKey,
    };
    if (cfg.anonKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${cfg.anonKey}`;
    }

    try {
      const [siteRes, projRes, eqRes] = await Promise.all([
        fetch(`${cfg.url}/rest/v1/site_content?id=eq.main&select=content&limit=1`, {
          headers,
          signal: AbortSignal.timeout(2500),
        }),
        fetch(
          `${cfg.url}/rest/v1/projects?select=id,title,location,sector,capacity_kw,savings_note&limit=40`,
          { headers, signal: AbortSignal.timeout(2500) }
        ),
        fetch(
          `${cfg.url}/rest/v1/equipment?select=name,category,price_pkr,unit_label,spec_highlight&limit=40`,
          { headers, signal: AbortSignal.timeout(2500) }
        ),
      ]);

      if (siteRes.ok) {
        const rows = (await siteRes.json()) as Array<{ content?: Record<string, unknown> }>;
        const siteData = rows[0]?.content;
        if (siteData && typeof siteData === 'object') {
          const extras = (siteData.pageExtras as Record<string, unknown> | undefined) || {};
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
        const docs = (await projRes.json()) as Array<Record<string, unknown>>;
        const legacyIds = new Set([
          'tufail-colony-villa',
          'mashabrum-lodge',
          'kachura-cold-storage',
          'shigar-clinic',
          'hussainabad-irrigation',
          'satellite-town-home',
        ]);
        const validDocs = docs.filter((d) => typeof d.id === 'string' && !legacyIds.has(d.id));
        if (validDocs.length > 0) {
          liveProjectsSummary = validDocs
            .map(
              (p) =>
                `- ${String(p.title || '')} (${String(p.location || '')}, ${String(
                  p.sector || ''
                )}, ${Number(p.capacity_kw ?? p.capacityKw) || 0} kW): ${String(
                  p.savings_note ?? p.savingsNote ?? ''
                )}`
            )
            .join('\n');
        }
      }

      if (eqRes.ok) {
        const docs = (await eqRes.json()) as Array<Record<string, unknown>>;
        if (docs.length > 0) {
          liveEquipmentSummary = docs
            .map(
              (e) =>
                `- ${String(e.name || '')} [${String(e.category || '')}]: PKR ${Number(
                  e.price_pkr ?? e.pricePkr ?? 0
                ).toLocaleString()} ${String(e.unit_label ?? e.unitLabel ?? '')} — ${String(
                  e.spec_highlight ?? e.specHighlight ?? ''
                )}`
            )
            .join('\n');
        }
      }
    } catch {
      // Fall back cleanly to canonical defaults if Supabase REST read times out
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
