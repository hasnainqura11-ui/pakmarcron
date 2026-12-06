import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ExternalLink, MessageCircle, Send, X } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { soundEngine } from '../utils/soundEngine';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

const QUICK_PROMPTS = [
  '5 kW & 10 kW Solar Price?',
  'Book Engineer Site Survey',
  'Office Address & Hours',
  'Inverters & LiFePO4 Stock',
];

function getNowLabel(): string {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function WhatsAppChatBot() {
  const { siteContent } = useFirebase();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: `Assalam-o-Alaikum! Welcome to ${siteContent.companyName}. Ask about solar system sizing, equipment stock, or booking an engineer visit.`,
      time: 'Now',
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const generateBotReply = (query: string): string => {
    const q = query.toLowerCase();

    if (q.includes('price') || q.includes('5 kw') || q.includes('10 kw') || q.includes('cost') || q.includes('rate')) {
      return (
        `In Skardu, a turnkey 5 kW Hybrid system typically starts around PKR 7.2 – 8.5 Lac depending on battery type (Tubular vs. LiFePO4), while 10 kW ranges from PKR 13.5 – 16.5 Lac. Use our Solar Calculator or share your monthly bill so ${siteContent.leadEngineerName} can prepare an exact BoQ.`
      );
    }
    if (q.includes('survey') || q.includes('book') || q.includes('visit') || q.includes('appointment')) {
      return (
        `We schedule Skardu site surveys (${siteContent.hours}). Tap the Booking button at the top of the page to open our instant survey popup, or continue on WhatsApp (${siteContent.whatsappNumber}) to confirm your roof inspection slot.`
      );
    }
    if (q.includes('address') || q.includes('location') || q.includes('hour') || q.includes('office') || q.includes('where')) {
      return (
        `Our office is located at ${siteContent.address}. Office hours are ${siteContent.hours}.`
      );
    }
    if (q.includes('inverter') || q.includes('battery') || q.includes('panel') || q.includes('stock') || q.includes('equipment')) {
      return (
        'We supply Tier-1 585W N-Type TOPCon Bifacial panels, 8 kW & 15 kW IP65 Hybrid Inverters, 5.12 kWh LiFePO4 lithium packs, galvanized L2 mounting structures, and Schneider/Chint DC/AC protection kits—all stocked for local dispatch in Skardu.'
      );
    }
    if (q.includes('ikhlaq') || q.includes('engineer') || q.includes('team')) {
      return (
        `Our projects are led by ${siteContent.leadEngineerName} (${siteContent.leadEngineerRole}, ${siteContent.leadEngineerExperience}). Every installation includes proper earthing, SPD surge protection, and warranty support.`
      );
    }
    return (
      `Thank you for contacting ${siteContent.companyName}! For instant project engineering, equipment orders, or site visits (${siteContent.hours}), you can ask about pricing, system sizing, or continue directly on our official WhatsApp at ${siteContent.whatsappNumber}.`
    );
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    soundEngine.playMessagePop(true);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      time: getNowLabel(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    window.setTimeout(() => {
      soundEngine.playMessagePop(false);
      const reply: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: generateBotReply(trimmed),
        time: getNowLabel(),
      };
      setMessages((prev) => [...prev, reply]);
    }, 380);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const latestUserQuery = [...messages].reverse().find((m) => m.sender === 'user')?.text;
  const whatsappBase = `https://wa.me/${siteContent.whatsappDigits || '923422900942'}`;
  const realWhatsAppUrl = `${whatsappBase}?text=${encodeURIComponent(
    latestUserQuery
      ? `Assalam-o-Alaikum ${siteContent.shortName} Skardu, regarding: ${latestUserQuery}`
      : `Assalam-o-Alaikum ${siteContent.companyName}! I would like solar consultation.`
  )}`;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {open && (
        <div className="mb-3 w-[340px] sm:w-[370px] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[500px]">
          {/* Chat Header */}
          <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{siteContent.shortName} WhatsApp Desk</p>
                <p className="text-[11px] text-emerald-100 truncate">
                  Skardu · {siteContent.whatsappNumber}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playToggleClick(false);
                setOpen(false);
              }}
              aria-label="Close WhatsApp assistant"
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#ECE5DD]/55 min-h-[240px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[84%] rounded-xl px-3 py-2 text-xs leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-[#DCF8C6] text-slate-900 rounded-tr-xs'
                      : 'bg-white text-slate-800 rounded-tl-xs border border-slate-200/70'
                  }`}
                >
                  <p>{msg.text}</p>
                  <p className="text-[10px] text-slate-400 text-right mt-1 font-mono">
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick Prompt Buttons */}
          <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:border-[#075E54] text-[11px] font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Real WhatsApp Handoff Bar */}
          <a
            href={realWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundEngine.playKeyClick(8)}
            className="px-3.5 py-2 bg-[#25D366]/12 hover:bg-[#25D366]/20 border-t border-emerald-200/60 text-xs font-semibold text-[#075E54] flex items-center justify-between transition-colors"
          >
            <span>Continue on Real WhatsApp ({siteContent.whatsappNumber})</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your solar question..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#075E54]"
            />
            <button
              type="submit"
              aria-label="Send WhatsApp message"
              className="w-9 h-9 rounded-lg bg-[#075E54] hover:bg-[#054c44] text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating WhatsApp Trigger Button */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playToggleClick(!open);
          setOpen((prev) => !prev);
        }}
        aria-label="Open WhatsApp Solar Assistant"
        className="h-13 px-4 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white shadow-lg flex items-center gap-2 transition-transform hover:scale-105 active:scale-95"
      >
        <MessageCircle className="w-6 h-6 fill-white text-[#25D366]" />
        <span className="text-xs font-bold tracking-wide hidden sm:inline whitespace-nowrap">
          WhatsApp Chat
        </span>
      </button>
    </div>
  );
}
