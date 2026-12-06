import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Mail, MessageCircle, Sparkles, User, X } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { COMPANY_INFO } from '../data/companyData';
import { soundEngine } from '../utils/soundEngine';

const SESSION_STORAGE_KEY = 'pakmacron_quick_survey_v1';

const INTEREST_OPTIONS = [
  '5-10 kW Home Solar',
  'Commercial / Hotel Solar',
  'Industrial / Cold Storage',
  'Site Survey / Maintenance',
];

export function QuickSurveyModal() {
  const { siteContent, saveQuickLead } = useFirebase();
  const extras = siteContent.pageExtras;

  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState(INTEREST_OPTIONS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!extras.quickPopupEnabled) return;
    try {
      if (sessionStorage.getItem(SESSION_STORAGE_KEY)) return;
    } catch {
      // ignore sessionStorage restrictions
    }

    const delayMs = Math.max(1, Number(extras.quickPopupDelaySec) || 2) * 1000;
    const timer = window.setTimeout(() => {
      setOpen(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [extras.quickPopupEnabled, extras.quickPopupDelaySec]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        try {
          sessionStorage.setItem(SESSION_STORAGE_KEY, 'dismissed');
        } catch {
          // ignore
        }
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const dismiss = () => {
    soundEngine.playKeyClick(0);
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, 'dismissed');
    } catch {
      // ignore
    }
    setOpen(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      await saveQuickLead({
        fullName: fullName.trim(),
        email: email.trim(),
        interest,
      });
      soundEngine.playSuccessChime();
      setSubmitted(true);
      try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, 'submitted');
      } catch {
        // ignore
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${siteContent.whatsappDigits || COMPANY_INFO.whatsappDigits}`;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={extras.quickPopupHeading || 'Quick Solar Estimate'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
            className="fixed inset-0 bg-[#061830]/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-[26px] bg-white/92 backdrop-blur-xl border border-white/75 shadow-2xl overflow-hidden"
          >
            {/* Top Brand Accent Header */}
            <div className="bg-[#061830] px-6 py-5 text-white relative">
              <button
                type="button"
                aria-label="Close quick survey"
                onClick={dismiss}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#F0AC00] tracking-wide mb-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {siteContent.shortName || 'Pak Macron'} · Skardu Solar Desk
              </p>
              <h2 className="text-lg sm:text-xl font-display font-bold leading-snug pr-6">
                {extras.quickPopupHeading}
              </h2>
            </div>

            <div className="p-6">
              {submitted ? (
                <div className="text-center space-y-4 py-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-display font-bold text-slate-900">
                      Request Received!
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Thank you, <span className="font-semibold text-slate-900">{fullName}</span>. Our
                      engineering desk has logged <span className="font-mono">{email}</span> and
                      will reach out shortly.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                    <a
                      href={`${whatsappHref}?text=${encodeURIComponent(
                        `Assalam-o-Alaikum ${siteContent.companyName}, my name is ${fullName} (${email}). I submitted a quick solar inquiry for ${interest}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs font-bold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp Now
                    </a>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Continue Browsing
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">{extras.quickPopupSubtext}</p>

                  {errorMsg && (
                    <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                      {errorMsg}
                    </p>
                  )}

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Your Name *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Tariq Mehmood"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0057A8]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          placeholder="e.g. name@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0057A8]"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                        Solar Requirement
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {INTEREST_OPTIONS.map((opt, idx) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              soundEngine.playKeyClick(idx);
                              setInterest(opt);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                              interest === opt
                                ? 'bg-[#0057A8] text-white font-semibold'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#F0AC00] hover:bg-[#D99500] disabled:opacity-60 text-[#061830] text-xs font-bold transition-colors cursor-pointer"
                    >
                      {submitting ? 'Sending...' : extras.quickPopupButtonLabel || 'Send Quick Request'}
                    </button>
                    <button
                      type="button"
                      onClick={dismiss}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-600 cursor-pointer"
                    >
                      Skip
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
