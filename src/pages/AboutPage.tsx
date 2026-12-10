import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Building2, CheckCircle2, Clock, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BRAND_ASSETS, COMPANY_INFO } from '../data/companyData';
import { useFirebase } from '../context/FirebaseContext';
import { useBookingModal } from '../context/BookingModalContext';
import { SmartImage } from '../components/SmartImage';
import { soundEngine } from '../utils/soundEngine';

const ENGINEERING_PILLARS = [
  {
    step: '01',
    title: 'Turnkey Solar PV Architecture',
    detail:
      'Complete engineering design, procurement, installation, and commissioning for On-Grid net-metering, Off-Grid microgrids, and Hybrid lithium backup systems.',
  },
  {
    step: '02',
    title: 'Nationwide & High-Altitude Execution',
    detail:
      'Overcoming extreme weather and logistics across Gilgit-Baltistan, Islamabad, Rawalpindi, Lahore, and Multan with snow-rated and wind-rated mounting structures.',
  },
  {
    step: '03',
    title: 'Specialized Electrical & Pumping',
    detail:
      'High-capacity 10–50 HP solar water pumping, aviation tower systems, institutional fire alarms, and multi-year electrical Operation & Maintenance contracts.',
  },
  {
    step: '04',
    title: 'Responsive After-Sales Support',
    detail:
      'Direct field engineering diagnostics and preventive maintenance coordinated through our permanent offices in Naval Anchorage Islamabad and College Road Skardu.',
  },
];

const INSTITUTIONAL_HIGHLIGHTS = [
  {
    client: 'PAF Base Qadri, Skardu',
    scope: '331 kW + 180 kW Solar Hybrid Systems (511 kW Combined)',
    sector: 'Defense & Aviation',
  },
  {
    client: 'HBL Microfinance Bank',
    scope: '200+ Branches Nationwide (12 kW Hybrid, 40 kW & 20 kW On-Grid)',
    sector: 'Banking Rollout',
  },
  {
    client: 'Embassy of Korea, Islamabad',
    scope: '250 kW Commercial Solar On-Grid System',
    sector: 'Diplomatic Facility',
  },
  {
    client: 'Joint Staff Headquarters, Chaklala',
    scope: '170 kW & 100 kW Solar Hybrid + Term Electrical Maintenance',
    sector: 'Defense Garrison',
  },
  {
    client: 'RHQ & Abdullah Hospitals, Skardu',
    scope: '30 kW & 12 kW Critical Healthcare Hybrid Backup',
    sector: 'Healthcare',
  },
  {
    client: 'APS Gilgit, Cadet College & Chief Court',
    scope: '50 kW Hybrid, 20 kW Pumping & Institutional Microgrids',
    sector: 'Education & Civic',
  },
];

export function AboutPage() {
  const { siteContent } = useFirebase();
  const { openBookingModal } = useBookingModal();
  const extras = siteContent.pageExtras;
  const whatsappHref = `https://wa.me/${siteContent.whatsappDigits || COMPANY_INFO.whatsappDigits}`;

  return (
    <div className="bg-slate-50">
      {/* Page Hero Header */}
      <section className="bg-[#061830] text-white py-14 sm:py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#F0AC00] tracking-wide mb-2">
            Established {COMPANY_INFO.foundedYear} · {siteContent.leadEngineerExperience} ·{' '}
            {extras.totalPortfolioLabel || COMPANY_INFO.totalCapacityCompleted}
          </p>
          <h1
            className="text-3xl sm:text-5xl font-display font-bold tracking-tight max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Engineering Dependable Solar & Electrical Infrastructure Across Pakistan
          </h1>
          <p className="mt-4 text-base text-slate-300 max-w-2xl leading-relaxed">
            {siteContent.footerDescription}
          </p>
        </div>
      </section>

      {/* Company Overview & Field Proof */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-5"
          >
            <span className="text-xs font-semibold text-[#0057A8] tracking-wide">
              Who We Are
            </span>
            <h2
              className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Built on Field Engineering, Technical Accountability & Nationwide Reach
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Founded in {COMPANY_INFO.foundedYear},{' '}
              <strong className="text-slate-900">{siteContent.companyName}</strong> operates with
              full-time engineering teams out of{' '}
              <strong className="text-slate-900">Naval Anchorage, Islamabad</strong> and{' '}
              <strong className="text-slate-900">College Road, Skardu</strong>.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {siteContent.leadEngineerBio}
            </p>

            {/* Quantified Proof Strip */}
            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-slate-200">
              <div>
                <p className="text-2xl sm:text-3xl font-display font-bold text-[#0057A8] tabular-nums">
                  3.5+ MW
                </p>
                <p className="text-xs text-slate-500 mt-1">Installed Capacity</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-display font-bold text-[#0057A8] tabular-nums">
                  200+
                </p>
                <p className="text-xs text-slate-500 mt-1">Institutional Sites</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-display font-bold text-[#0057A8] tabular-nums">
                  8+ Yrs
                </p>
                <p className="text-xs text-slate-500 mt-1">Field Experience</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                Schedule Site Consultation
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/projects"
                onClick={() => soundEngine.playKeyClick(2)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
              >
                Explore Completed Projects
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
              <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
                <SmartImage
                  src={extras.bookingPagePhoto || BRAND_ASSETS.images.engineerInspection}
                  alt={`${siteContent.companyName} solar engineering inspection team`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex flex-wrap items-center justify-between gap-3 bg-white border-t border-slate-100">
                <div className="flex items-center gap-2.5 text-xs text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-[#0057A8] shrink-0" />
                  <span className="font-medium">
                    Tier-1 Photovoltaic Hardware & Engineered Protection Standards
                  </span>
                </div>
                <Link
                  to="/services"
                  onClick={() => soundEngine.playKeyClick(1)}
                  className="text-xs font-semibold text-[#0057A8] hover:text-[#D99500] transition-colors"
                >
                  View Services →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Engineering Capabilities */}
      <section className="py-14 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-semibold text-[#0057A8] tracking-wide">
              How We Work
            </span>
            <h2
              className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mt-1 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              From Engineering BoQ to Long-Term System Performance
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ENGINEERING_PILLARS.map((pillar) => (
              <div
                key={pillar.step}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-2xl font-bold text-[#F0AC00]">{pillar.step}</span>
                  <h3 className="text-base font-display font-bold text-slate-900 mt-2">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Institutional & Commercial Footprint */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold text-[#0057A8] tracking-wide">
              Proven Track Record
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mt-1">
              Selected Institutional & Commercial Deployments
            </h2>
          </div>
          <Link
            to="/projects"
            onClick={() => soundEngine.playKeyClick(3)}
            className="text-xs sm:text-sm font-semibold text-[#0057A8] hover:text-[#D99500] transition-colors"
          >
            Inspect Full Portfolio →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {INSTITUTIONAL_HIGHLIGHTS.map((item) => (
            <div
              key={item.client}
              className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#0057A8]">{item.sector}</p>
                  <h3 className="text-base font-display font-bold text-slate-900 mt-1">
                    {item.client}
                  </h3>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.scope}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Offices & Direct Contact Strip */}
      <section className="py-14 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#0057A8]">
              <Building2 className="w-4 h-4" />
              <h3 className="text-sm font-display font-bold text-slate-900">
                Islamabad Head Office
              </h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed flex items-start gap-2">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>{extras.islamabadAddress || COMPANY_INFO.islamabadAddress}</span>
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{siteContent.hours}</span>
            </p>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#0057A8]">
              <Building2 className="w-4 h-4" />
              <h3 className="text-sm font-display font-bold text-slate-900">
                Skardu Regional Office
              </h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed flex items-start gap-2">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>{extras.skarduAddress || COMPANY_INFO.skarduAddress}</span>
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono font-semibold text-slate-700 hover:text-[#0057A8]"
              >
                {siteContent.whatsappNumber}
              </a>
            </p>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-[#061830] text-white p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#F0AC00]">Direct Inquiry</p>
              <h3 className="text-lg font-display font-bold mt-1">
                Planning a Solar or Electrical Project?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                Speak directly with our Islamabad or Skardu engineering team for a custom load
                assessment and quote.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/contact"
                onClick={() => soundEngine.playKeyClick(4)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F0AC00] hover:bg-[#d99a00] text-[#061830] text-xs font-bold transition-colors"
              >
                Contact Us
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/calculators"
                onClick={() => soundEngine.playKeyClick(5)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/25 text-white hover:bg-white/10 text-xs font-semibold transition-colors"
              >
                Solar Calculator
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
