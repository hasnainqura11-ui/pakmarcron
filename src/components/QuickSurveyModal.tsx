import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, MessageCircle, X } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { COMPANY_INFO } from '../data/companyData';
import { soundEngine } from '../utils/soundEngine';

const SESSION_STORAGE_KEY = 'pakmacron_quick_survey_v2';

export function QuickSurveyModal() {
  const { siteContent, saveQuickLead } = useFirebase();
  const extras = siteContent.pageExtras;

  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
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

  const heading =
    !extras.quickPopupHeading ||
    extras.quickPopupHeading === 'Get Your Free Skardu Solar Estimate in 2 Seconds'
      ? 'Have a question?'
      : extras.quickPopupHeading;

  const subtext =
    !extras.quickPopupSubtext ||
    extras.quickPopupSubtext.toLowerCase().includes('2-second') ||
    extras.quickPopupSubtext.toLowerCase().includes('2 seconds')
      ? 'Contact us today to see how we can help you find the right solar solution for your property.'
      : extras.quickPopupSubtext;

  const ctaLabel =
    !extras.quickPopupButtonLabel || extras.quickPopupButtonLabel === 'Send Quick Request'
      ? 'Get in touch'
      : extras.quickPopupButtonLabel;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !message.trim()) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      await saveQuickLead({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        company: company.trim(),
        message: message.trim(),
        interest: company.trim() || 'Website Contact Popup',
      });
      soundEngine.playSuccessChime();
      setSubmitted(true);
      try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, 'submitted');
      } catch {
        // ignore
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${siteContent.whatsappDigits || COMPANY_INFO.whatsappDigits}`;
  const whatsappPrefill = encodeURIComponent(
    `Assalam-o-Alaikum ${siteContent.companyName}, I am ${fullName}${company ? ` (${company})` : ''}. Phone: ${phone}, Email: ${email}. Message: ${message}`
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end p-4 sm:p-6 md:p-10"
          role="dialog"
          aria-modal="true"
          aria-label={heading}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
            className="fixed inset-0 bg-[#061830]/25 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[440px] min-h-[520px] rounded-[28px] bg-white/95 backdrop-blur-xl border border-white/80 shadow-[0_24px_70px_-16px_rgba(6,24,48,0.28)] flex flex-col justify-between p-7 sm:p-9"
          >
            {/* Minimal Top Close */}
            <div className="flex justify-end">
              <button
                type="button"
                aria-label="Close contact popup"
                onClick={dismiss}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <span>Close</span>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {submitted ? (
              <div className="flex-1 flex flex-col justify-between pt-4">
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Check className="w-5 h-5" />
                  </div>
                  <h2 className="text-3xl font-display font-medium tracking-tight text-slate-900 leading-tight">
                    Thank you, {fullName.split(' ')[0]}.
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    We have received your message and our engineering team will follow up with you at{' '}
                    <span className="font-medium text-slate-900">{phone}</span> or{' '}
                    <span className="font-medium text-slate-900">{email}</span>.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-8">
                  <a
                    href={`${whatsappHref}?text=${whatsappPrefill}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#0057A8] hover:text-[#061830] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Continue on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-3 rounded-full bg-[#061830] hover:bg-[#0057A8] text-white pl-1.5 pr-5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-full bg-white text-[#061830] flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <span>Done</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between pt-2">
                <div className="space-y-6">
                  <div className="space-y-2.5">
                    <h2 className="text-3xl sm:text-[34px] font-display font-medium tracking-tight text-slate-900 leading-[1.12]">
                      {heading}
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed max-w-[34ch]">
                      {subtext}
                    </p>
                  </div>

                  {errorMsg && (
                    <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                      {errorMsg}
                    </p>
                  )}

                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        aria-label="Name"
                        placeholder="Name*"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl bg-[#F4F5F7] hover:bg-[#ECEEF2] focus:bg-white px-4 py-3 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-500 border border-transparent focus:border-[#0057A8]/35 outline-none transition-colors"
                      />
                      <input
                        type="text"
                        aria-label="Company Name"
                        placeholder="Company Name"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full rounded-xl bg-[#F4F5F7] hover:bg-[#ECEEF2] focus:bg-white px-4 py-3 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-500 border border-transparent focus:border-[#0057A8]/35 outline-none transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="email"
                        required
                        aria-label="Email"
                        placeholder="Email*"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl bg-[#F4F5F7] hover:bg-[#ECEEF2] focus:bg-white px-4 py-3 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-500 border border-transparent focus:border-[#0057A8]/35 outline-none transition-colors"
                      />
                      <input
                        type="tel"
                        required
                        aria-label="Phone Number"
                        placeholder="Phone Number*"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl bg-[#F4F5F7] hover:bg-[#ECEEF2] focus:bg-white px-4 py-3 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-500 border border-transparent focus:border-[#0057A8]/35 outline-none transition-colors"
                      />
                    </div>

                    <textarea
                      required
                      rows={3}
                      aria-label="How can we help you?"
                      placeholder="How can we help you?*"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-xl bg-[#F4F5F7] hover:bg-[#ECEEF2] focus:bg-white px-4 py-3 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-500 border border-transparent focus:border-[#0057A8]/35 outline-none transition-colors resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-7">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-3 rounded-full bg-[#061830] hover:bg-[#0057A8] disabled:opacity-60 text-white pl-1.5 pr-5 py-1.5 text-xs font-semibold transition-colors cursor-pointer shadow-sm"
                  >
                    <span className="w-8 h-8 rounded-full bg-white text-[#061830] flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <span>{submitting ? 'Sending...' : ctaLabel}</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
