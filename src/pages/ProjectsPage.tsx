import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { PROJECTS } from '../data/companyData';
import { soundEngine } from '../utils/soundEngine';

const SECTORS = ['All', 'Residential', 'Commercial', 'Industrial'] as const;

export function ProjectsPage() {
  const [sector, setSector] = useState<string>('All');

  const filtered =
    sector === 'All' ? PROJECTS : PROJECTS.filter((p) => p.sector === sector);

  const marqueeProjects = [...PROJECTS, ...PROJECTS];

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header */}
      <section className="bg-[#061830] text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#F0AC00] tracking-wide mb-2">
            Skardu & Gilgit-Baltistan Portfolio
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
            Completed Solar PV & Microgrid Installations
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            From residential hybrid rooftops in Tufail Colony to cold storage microgrids in Kachura
            and diagnostic clinics in Shigar.
          </p>
        </div>
      </section>

      {/* Left-to-Right Sliding Visual Reel */}
      <section className="py-8 bg-white border-b border-slate-200 overflow-hidden">
        <div className="marquee-pause overflow-hidden">
          <div className="flex gap-4 w-max animate-marquee-ltr">
            {marqueeProjects.map((item, idx) => (
              <div
                key={`reel-${item.id}-${idx}`}
                className="w-[280px] shrink-0 rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-3 py-2 flex items-center justify-between text-xs bg-white">
                  <span className="font-semibold text-slate-900 truncate pr-2">{item.location}</span>
                  <span className="font-mono font-bold text-[#0057A8] shrink-0">
                    {item.capacityKw} kW
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filterable Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 bg-slate-200/70 p-1.5 rounded-xl">
            {SECTORS.map((sec, idx) => (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  soundEngine.playKeyClick(idx);
                  setSector(sec);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  sector === sec
                    ? 'bg-white text-[#0057A8] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>

          <Link
            to="/book"
            onClick={() => soundEngine.playKeyClick(5)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-semibold transition-colors"
          >
            Start Your Project
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#0057A8]">{project.sector}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.year}</span>
                  </div>
                  <h2 className="text-lg font-display font-bold text-slate-900 mt-1">
                    {project.title}
                  </h2>
                  <p className="inline-flex items-center gap-1 text-xs text-slate-500 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#F0AC00]" />
                    {project.location}
                  </p>
                  <p className="text-xs text-slate-700 mt-3 leading-relaxed">
                    {project.savingsNote}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block">Solar Array</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {project.capacityKw} kW
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Storage</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {project.storageKwh > 0 ? `${project.storageKwh} kWh` : 'Direct Drive'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Yield</span>
                  <span className="font-mono font-bold text-[#0057A8] tabular-nums">
                    {project.annualMwh}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
