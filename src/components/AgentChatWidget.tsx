import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ExternalLink, MessageCircle, MessageSquareText, Send, X } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { COMPANY_INFO } from '../data/companyData';
import { soundEngine } from '../utils/soundEngine';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  time: string;
  isError?: boolean;
}

const QUICK_PROMPTS = [
  'Show 3.5+ MW completed projects',
  'Islamabad & Skardu office addresses',
  'On-grid, Off-grid & Hybrid solutions',
  'How to book a solar survey?',
];

function getNowLabel(): string {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function AgentChatWidget() {
  const { siteContent } = useFirebase();
  const extras = siteContent.pageExtras;

  const [open, setOpen] = useState(false);
  const [hasUnreadBadge, setHasUnreadBadge] = useState(true);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const welcomeText =
    extras.agentGreeting ||
    `Assalam-o-Alaikum! Welcome to ${siteContent.companyName}. Ask me anything about our solar solutions, 3.5+ MW completed projects, or Islamabad & Skardu offices.`;

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: welcomeText,
      time: 'Now',
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome-1' && prev[0].text !== welcomeText) {
        return [{ ...prev[0], text: welcomeText }];
      }
      return prev;
    });
  }, [welcomeText]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, sending, open]);

  if (extras.agentEnabled === false) {
    return null;
  }

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    soundEngine.playMessagePop(true);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      time: getNowLabel(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => !m.isError)
        .slice(-12)
        .map((m) => ({
          role: m.sender,
          text: m.text,
        }));

      const res = await fetch('/api/agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !payload.reply) {
        throw new Error(
          payload.error || 'Agent could not respond right now. Please try again or reach us on WhatsApp.'
        );
      }

      soundEngine.playMessagePop(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: payload.reply!,
          time: getNowLabel(),
        },
      ]);
    } catch (err) {
      soundEngine.playToggleClick(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'Unable to reach our agent right now. Please message us directly on WhatsApp.',
          time: getNowLabel(),
          isError: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const latestUserQuery = [...messages].reverse().find((m) => m.sender === 'user')?.text;
  const whatsappDigits = siteContent.whatsappDigits || COMPANY_INFO.whatsappDigits;
  const whatsappDisplay = siteContent.whatsappNumber || COMPANY_INFO.whatsappNumber;
  const realWhatsAppUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    latestUserQuery
      ? `Assalam-o-Alaikum ${siteContent.companyName}, regarding: ${latestUserQuery}`
      : `Assalam-o-Alaikum ${siteContent.companyName}! I would like to discuss a solar or electrical project.`
  )}`;

  const buttonLabel = extras.agentButtonLabel || 'Talk to our Agent';
  const agentName = extras.agentName || 'Pak Macron Agent';
  const agentSubtitle = extras.agentSubtitle || 'Official Solar & Engineering Support';

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {open && (
        <div className="mb-3 w-[340px] sm:w-[385px] rounded-3xl bg-white border border-slate-200/90 shadow-2xl overflow-hidden flex flex-col max-h-[540px]">
          {/* Header */}
          <div className="bg-[#061830] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <MessageSquareText className="w-4 h-4 text-[#F0AC00]" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#061830]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{agentName}</p>
                <p className="text-[11px] text-slate-300 truncate">{agentSubtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playToggleClick(false);
                setOpen(false);
              }}
              aria-label="Close agent chat"
              className="p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-slate-50 min-h-[250px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-[#0057A8] text-white rounded-tr-xs'
                      : msg.isError
                        ? 'bg-amber-50 text-amber-900 border border-amber-200 rounded-tl-xs'
                        : 'bg-white text-slate-800 rounded-tl-xs border border-slate-200/80'
                  }`}
                >
                  <p>{msg.text}</p>
                  <p
                    className={`text-[10px] text-right mt-1 font-mono ${
                      msg.sender === 'user' ? 'text-white/70' : 'text-slate-400'
                    }`}
                  >
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-xs bg-white border border-slate-200/80 px-3.5 py-2.5 flex items-center gap-1.5 shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:240ms]" />
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick Prompt Suggestions */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={sending}
                onClick={() => void sendMessage(prompt)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-[11px] font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Official WhatsApp Direct Link */}
          <a
            href={realWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundEngine.playKeyClick(8)}
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100/80 border-t border-emerald-200/60 text-xs font-semibold text-emerald-800 flex items-center justify-between transition-colors"
          >
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              WhatsApp: {whatsappDisplay}
            </span>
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
              disabled={sending}
              placeholder="Ask about Pak Macron solar & projects..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0057A8]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message to Pak Macron agent"
              className="w-9 h-9 rounded-xl bg-[#061830] hover:bg-[#0057A8] disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Notification Trigger: "Talk to our Agent" */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playToggleClick(!open);
          setHasUnreadBadge(false);
          setOpen((prev) => !prev);
        }}
        aria-label={buttonLabel}
        className="relative rounded-full bg-[#061830] hover:bg-[#0057A8] text-white shadow-xl border border-white/15 pl-3.5 pr-4 py-2.5 flex items-center gap-2.5 transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
      >
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
        </span>
        <MessageSquareText className="w-4 h-4 text-[#F0AC00] shrink-0" />
        <span className="text-xs font-semibold tracking-wide whitespace-nowrap">
          {buttonLabel}
        </span>
        {!open && hasUnreadBadge && (
          <span className="ml-0.5 w-4 h-4 rounded-full bg-[#F0AC00] text-[#061830] text-[10px] font-bold flex items-center justify-center">
            1
          </span>
        )}
      </button>
    </div>
  );
}
