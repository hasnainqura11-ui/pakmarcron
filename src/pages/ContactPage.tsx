import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { COMPANY_INFO, SKARDU_AREAS } from '../data/companyData';
import { useFirebase } from '../context/FirebaseContext';
import { soundEngine } from '../utils/soundEngine';

const INQUIRY_TOPICS = [
  'Solar PV Quote (Residential / Commercial)',
  'Industrial or Institutional Microgrid',
  'Solar Water Pumping Inquiry',
  'Equipment & Hardware Pricing',
  'Maintenance & After-Sales Support',
  'General / Partnership Inquiry',
];

export function ContactPage() {
  const { siteContent, saveQuickLead } = useFirebase();
  const extras = siteContent.pageExtras;
  const whatsappHref = `https://wa.me/${siteContent.whatsappDigits || COMPANY_INFO.whatsappDigits}`;
  const telHref = `tel:+${siteContent.whatsappDigits || COMPANY_INFO.whatsappDigits}`;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cityOrRegion, setCityOrRegion] = useState(SKARDU_AREAS[1]);
  const [topic, setTopic] = useState(INQUIRY_TOPICS[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (fullName.trim().length < 2) {
      soundEngine.playToggleClick(false);
      setErrorMsg('Please enter your full name.');
      return;
    }

    const emailTrimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      soundEngine.playToggleClick(false);
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const cleanedPhone = phone.replace(/[\s-]/g, '');
    if (cleanedPhone.length < 10) {
      soundEngine.playToggleClick(false);
      setErrorMsg('Please enter a valid phone or WhatsApp number (e.g. 0342 2900942).');
      return;
    }

    if (message.trim().length < 5) {
      soundEngine.playToggleClick(false);
      setErrorMsg('Please share a brief note about how our engineering team can help.');
      return;
    }

    setSubmitting(true);
    try {
      await saveQuickLead({
        fullName: fullName.trim(),
        email: emailTrimmed,
        phone: phone.trim(),
        company: cityOrRegion,
        message: message.trim(),
        interest: topic,
      });
      soundEngine.playSuccessChime();
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to send your message right now. Please try WhatsApp or phone.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappPrefill = encodeURIComponent(
    `Assalam-o-Alaikum ${siteContent.companyName}, I am ${fullName || 'a client'} (${cityOrRegion}). Topic: ${topic}. Phone: ${phone || 'N/A'}, Email: ${email || 'N/A'}. Message: ${message || 'Please contact me.'}`
  );

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Page Header */}
      <section className="bg-[#061830] text-white py-12 sm:py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#F0AC00] tracking-wide mb-2">
            Islamabad & Skardu Engineering Offices · {siteContent.hours}
          </p>
          <h1
            className="text-3xl sm:text-5xl font-display font-bold tracking-tight max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Contact Pak Macron Engineering
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Reach our engineering offices in Islamabad and Skardu for turnkey solar proposals,
            equipment pricing, electrical O&M contracts, or general inquiries.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Direct Office Directory */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="text-lg font-display font-bold text-slate-900">
                Offices & Direct Channels
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Direct coordination with our engineering & sales teams nationwide.
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-slate-100 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-[#0057A8] shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-slate-900">Islamabad Head Office</p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    {extras.islamabadAddress || COMPANY_INFO.islamabadAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0057A8] shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-slate-900">Skardu Regional Office</p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    {extras.skarduAddress || COMPANY_INFO.skarduAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#0057A8] shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-slate-900">Phone & WhatsApp</p>
                  <a
                    href={telHref}
                    className="font-mono font-semibold text-sm text-[#0057A8] hover:underline block mt-0.5"
                  >
                    {siteContent.whatsappNumber}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#0057A8] shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-slate-900">Working Hours</p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{siteContent.hours}</p>
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundEngine.playKeyClick(3)}
                className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs sm:text-sm font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Message on WhatsApp ({siteContent.whatsappNumber})
              </a>
              <a
                href={siteContent.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#F0AC00]" />
                Open Office Location on Google Maps
              </a>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
            <h3 className="text-sm font-display font-bold text-slate-900">
              Need an On-Site Engineer Visit?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Choose an exact date and time slot for a roof inspection, load audit, or equipment
              order handoff.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/book"
                onClick={() => soundEngine.playKeyClick(1)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0057A8] hover:text-[#D99500]"
              >
                Schedule Site Survey →
              </Link>
              <Link
                to="/calculators"
                onClick={() => soundEngine.playKeyClick(2)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0057A8]"
              >
                Open Solar Calculator →
              </Link>
            </div>
          </div>
        </aside>

        {/* Right Column: Validated Inquiry Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-700">Inquiry Received</p>
                <h2 className="text-2xl font-display font-bold text-slate-900 mt-1">
                  Thank you, {fullName}.
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Your message has been delivered to our engineering desk. A representative will
                  reach out to <span className="font-mono font-semibold text-slate-900">{phone}</span>{' '}
                  or <span className="font-semibold text-slate-900">{email}</span> during business
                  hours ({siteContent.hours}).
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`${whatsappHref}?text=${whatsappPrefill}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Continue on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5"
            >
              <div className="border-b border-slate-200/80 pb-4">
                <h2 className="text-xl font-display font-bold text-slate-900">
                  Send an Inquiry to Our Team
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Share your project details or questions and our engineers will respond promptly.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Tariq Mahmood"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0057A8]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0342 2900942"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0057A8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0057A8]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-city"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Project City / Region
                  </label>
                  <select
                    id="contact-city"
                    value={cityOrRegion}
                    onChange={(e) => setCityOrRegion(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0057A8]"
                  >
                    {SKARDU_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Inquiry Subject
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0057A8]"
                >
                  {INQUIRY_TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Project Details or Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share required kW capacity, monthly electricity consumption, or maintenance requirements..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0057A8]"
                />
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0057A8] hover:bg-[#004487] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
