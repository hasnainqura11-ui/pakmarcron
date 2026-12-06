import { useState } from 'react';
import { ArrowRight, Calendar, Images, MapPin } from 'lucide-react';
import { type ProjectCase } from '../data/companyData';
import { useFirebase } from '../context/FirebaseContext';
import { useBookingModal } from '../context/BookingModalContext';
import { SmartImage } from '../components/SmartImage';
import { ProjectDetailModal } from '../components/ProjectDetailModal';
import { soundEngine } from '../utils/soundEngine';

const SECTORS = ['All', 'Residential', 'Commercial', 'Industrial'] as const;

export function ProjectsPage() {
  const [sector, setSector] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectCase | null>(null);
  const { projects, siteContent } = useFirebase();
  const { openBookingModal } = useBookingModal();

  const filtered =
    sector === 'All' ? projects : projects.filter((p) => p.sector === sector);

  const marqueeProjects = [...projects, ...projects];

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header */}
      <section className="bg-[#061830] text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#F0AC00] tracking-wide mb-2">
            {siteContent.pageExtras.projectsPageKicker}
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
            {siteContent.projectsPageTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            {siteContent.projectsPageSubtext}
          </p>
        </div>
      </section>

      {/* Left-to-Right Sliding Visual Reel */}
      <section className="py-8 bg-white border-b border-slate-200 overflow-hidden">
        <div className="marquee-pause overflow-hidden">
          <div className="flex gap-4 w-max animate-marquee-ltr">
            {marqueeProjects.map((item, idx) => (
              <button
                type="button"
                key={`reel-${item.id}-${idx}`}
                onClick={() => {
                  soundEngine.playKeyClick(idx % 6);
                  setSelectedProject(item);
                }}
                className="w-[280px] shrink-0 rounded-xl overflow-hidden border border-slate-200 hover:border-[#0057A8] bg-slate-100 text-left transition-all cursor-pointer"
              >
                <div className="aspect-[16/9] overflow-hidden relative">
                  <SmartImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  {item.status && item.status !== 'Completed' && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-400 text-[#061830] text-[10px] font-bold">
                      {item.status}
                    </span>
                  )}
                </div>
                <div className="px-3 py-2 flex items-center justify-between text-xs bg-white">
                  <span className="font-semibold text-slate-900 truncate pr-2">{item.location}</span>
                  <span className="font-mono font-bold text-[#0057A8] shrink-0">
                    {item.capacityKw} kW
                  </span>
                </div>
              </button>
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

          <button
            type="button"
            onClick={() => openBookingModal({ serviceType: 'Turnkey Solar Project Consultation' })}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Start Your Project
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => {
            const photoCount = Math.max(
              1,
              new Set([project.image, ...(project.galleryImages || [])].filter(Boolean)).size
            );
            const statusStyle =
              project.status === 'In Progress'
                ? 'bg-amber-400 text-[#061830]'
                : project.status === 'Pending'
                  ? 'bg-sky-200 text-[#061830]'
                  : 'bg-emerald-500 text-white';

            return (
              <div
                key={project.id}
                onClick={() => {
                  soundEngine.playKeyClick(3);
                  setSelectedProject(project);
                }}
                className="rounded-2xl bg-white border border-slate-200 hover:border-[#0057A8] overflow-hidden flex flex-col justify-between cursor-pointer transition-colors group"
              >
                <div>
                  <div className="aspect-[16/10] bg-slate-200 overflow-hidden relative">
                    <SmartImage
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-xs ${statusStyle}`}
                    >
                      {project.status || 'Completed'}
                    </span>
                    {photoCount > 1 && (
                      <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-[10px] font-mono text-white">
                        <Images className="w-3 h-3 text-[#F0AC00]" />
                        {photoCount} photos
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#0057A8]">{project.sector}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {project.completionDate || project.year}
                      </span>
                    </div>
                    <h2 className="text-lg font-display font-bold text-slate-900 mt-1">
                      {project.title}
                    </h2>
                    <p className="inline-flex items-center gap-1 text-xs text-slate-500 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#F0AC00]" />
                      {project.location}
                    </p>
                    <p className="text-xs text-slate-700 mt-3 leading-relaxed line-clamp-2">
                      {project.fullDescription || project.savingsNote}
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
            );
          })}
        </div>
      </div>

      {/* Multi-Image Project Detail Modal */}
      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
