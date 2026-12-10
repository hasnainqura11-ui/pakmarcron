import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { COMPANY_INFO } from '../data/companyData';
import { useFirebase } from '../context/FirebaseContext';

export function PrivacyPolicyPage() {
  const { siteContent } = useFirebase();
  const extras = siteContent.pageExtras;
  const whatsappHref = `https://wa.me/${siteContent.whatsappDigits || COMPANY_INFO.whatsappDigits}`;

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header */}
      <section className="bg-[#061830] text-white py-12 sm:py-14 border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#F0AC00] tracking-wide mb-2">
            Legal & Data Transparency · Effective December 2026
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
            How {siteContent.companyName} collects, uses, and safeguards information submitted on
            pakmacron.com.
          </p>
        </div>
      </section>

      {/* Policy Document */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-10 space-y-8 text-slate-700">
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm text-slate-600">
            <ShieldCheck className="w-5 h-5 text-[#0057A8] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-slate-900">{siteContent.companyName}</strong> respects your
              privacy. We collect only the contact and project details required to respond to your
              solar or electrical engineering requests and prepare accurate Bills of Quantities.
            </p>
          </div>

          <article className="space-y-2.5">
            <h2 className="text-lg font-display font-bold text-slate-900">
              1. Information You Provide
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              When you book a site survey, submit a contact form, request an equipment quote, or
              contact us via WhatsApp, we may collect the following information you voluntarily
              enter:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
              <li>Full name and optional company or organization name.</li>
              <li>Phone / WhatsApp number and email address.</li>
              <li>
                City or project location, preferred consultation date, and roof or electrical load
                notes.
              </li>
              <li>
                Selected equipment items or system capacities generated in our Solar Calculator tools.
              </li>
            </ul>
          </article>

          <article className="space-y-2.5">
            <h2 className="text-lg font-display font-bold text-slate-900">
              2. Google Sign-In & Saved Quotes
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Browsing the website, calculating solar system sizes, and submitting survey or contact
              requests do not require an account. If you choose to sign in using Google
              Authentication (for example, to save custom sizing calculations or access authorized
              company portal features), we receive only your verified account identifier, display
              name, and email address from Google for authentication and access control.
            </p>
          </article>

          <article className="space-y-2.5">
            <h2 className="text-lg font-display font-bold text-slate-900">
              3. How We Use Collected Information
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
              <li>Scheduling site inspections from our Islamabad or Skardu engineering offices.</li>
              <li>Preparing customized technical specifications, pricing estimates, and proposals.</li>
              <li>
                Coordinating equipment orders, after-sales diagnostics, and term maintenance support.
              </li>
              <li>Responding directly to support questions you initiate via forms or chat.</li>
            </ul>
            <p className="text-sm leading-relaxed text-slate-600 pt-1">
              We do not sell, rent, or trade your personal contact details to third-party marketing
              brokers or unrelated advertisers.
            </p>
          </article>

          <article className="space-y-2.5">
            <h2 className="text-lg font-display font-bold text-slate-900">
              4. Automated Support Chat & Cloud Infrastructure
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Bookings, inquiries, and site configuration are stored using Google Firebase Cloud
              infrastructure with role-restricted access controls so only authorized Pak Macron
              personnel can review submitted client bookings and inquiries. Questions submitted in the
              optional automated website support widget are processed solely to provide immediate
              answers about Pak Macron solar services, equipment, and offices; please avoid sharing
              sensitive passwords or financial credentials in chat messages.
            </p>
          </article>

          <article className="space-y-2.5">
            <h2 className="text-lg font-display font-bold text-slate-900">
              5. Browser Storage & Essential Functionality
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Our website uses essential browser storage (`localStorage` and `sessionStorage`) solely
              to preserve your equipment inquiry cart, remember your solar sizing calculation during a
              session, and avoid repeatedly displaying dismissed contact popups.
            </p>
          </article>

          <article className="space-y-2.5 pt-4 border-t border-slate-200">
            <h2 className="text-lg font-display font-bold text-slate-900">
              6. Your Choices & Privacy Contact
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              You may request access to, correction of, or deletion of any contact or booking record
              you submitted to {siteContent.companyName} at any time.
            </p>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm space-y-1.5 text-slate-600 mt-3">
              <p>
                <strong className="text-slate-900">Company:</strong> {siteContent.companyName}
              </p>
              <p>
                <strong className="text-slate-900">Islamabad Office:</strong>{' '}
                {extras.islamabadAddress || COMPANY_INFO.islamabadAddress}
              </p>
              <p>
                <strong className="text-slate-900">Skardu Office:</strong>{' '}
                {extras.skarduAddress || COMPANY_INFO.skarduAddress}
              </p>
              <p>
                <strong className="text-slate-900">Phone / WhatsApp:</strong>{' '}
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-semibold text-[#0057A8] hover:underline"
                >
                  {siteContent.whatsappNumber}
                </a>
              </p>
              <p className="pt-1">
                <Link to="/contact" className="font-semibold text-[#0057A8] hover:underline">
                  Submit a Privacy or Data Request via Contact Us →
                </Link>
              </p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
