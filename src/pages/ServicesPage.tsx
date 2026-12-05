import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Check, Wrench } from 'lucide-react';
import { COMPANY_INFO, SERVICES } from '../data/companyData';
import { soundEngine } from '../utils/soundEngine';

const EXECUTION_STAGES = [
  {
    step: '01',
    title: 'Site Survey & Shade Audit',
    detail:
      'On-site roof measurement, structural check, sun-path shading analysis, and load meter inspection across Skardu & Baltistan.',
  },
  {
    step: '02',
    title: 'PV Sizing & Engineering BoQ',
    detail:
      'Complete electrical schematic, MPPT string voltage calculation, battery autonomy sizing, and transparent component quotation.',
  },
  {
    step: '03',
    title: 'Galvanized Mounting & Installation',
    detail:
      'High-wind 14-gauge hot-dip galvanized racking, UV-rated 6mm DC cabling, SPD surge protection, and copper earthing.',
  },
  {
    step: '04',
    title: 'Commissioning & Ongoing Maintenance',
    detail:
      'Full load transfer testing, inverter monitoring handover, and scheduled thermal/IV-curve preventive maintenance.',
  },
];

export function ServicesPage() {
  return (
    <div className="bg-slate-50">
      {/* Page Header */}
      <section className="bg-[#061830] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#F0AC00] tracking-wide mb-2">
            Solar PV & Technical Services · Since {COMPANY_INFO.foundedYear}
          </p>
          <h1
            className="text-3xl sm:text-5xl font-display font-bold tracking-tight max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Complete Engineering Execution from Roof Survey to Maintenance
          </h1>
          <p className="mt-4 text-base text-slate-300 max-w-2xl leading-relaxed">
            Whether powering a home in Tufail Colony, a boutique lodge on College Road, or an
            industrial cold storage plant in Kachura, every project is engineered for Baltistan’s
            climate.
          </p>
        </div>
      </section>

      {/* Detailed Service Cards */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {SERVICES.map((service, idx) => (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl bg-white border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            <div
              className={`lg:col-span-5 bg-slate-200 min-h-[260px] ${
                idx % 2 === 1 ? 'lg:order-2' : ''
              }`}
            >
              <img
                src={service.image}
                alt={service.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 text-xs text-slate-500 mb-2">
                  <span className="font-mono font-bold text-[#0057A8]">
                    {service.index}. {service.segment}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">Typical: {service.typicalCapacity}</span>
                </div>
                <h2 className="text-2xl font-display font-bold text-slate-900">{service.title}</h2>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">{service.summary}</p>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {service.deliverables.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2 text-sm text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl p-3"
                    >
                      <Check className="w-4 h-4 text-[#0057A8] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/book"
                  onClick={() => soundEngine.playKeyClick(idx)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-semibold transition-colors"
                >
                  Request Site Assessment
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/calculators"
                  onClick={() => soundEngine.playKeyClick(idx + 2)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
                >
                  Size This System
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </section>

      {/* 4-Stage Execution Workflow */}
      <section className="py-14 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2.5 mb-2">
            <Wrench className="w-4 h-4 text-[#0057A8]" />
            <span className="text-xs font-semibold text-[#0057A8]">Project Lifecycle</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mb-8">
            How Pak Macron Delivers Every Installation
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EXECUTION_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-2xl font-bold text-[#F0AC00]">{stage.step}</span>
                  <h3 className="text-base font-display font-bold text-slate-900 mt-2">
                    {stage.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{stage.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
