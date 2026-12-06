import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Images,
  MapPin,
  Quote,
  Star,
  X,
} from 'lucide-react';
import { type ProjectCase } from '../data/companyData';
import { useBookingModal } from '../context/BookingModalContext';
import { SmartImage } from './SmartImage';
import { soundEngine } from '../utils/soundEngine';

interface ProjectDetailModalProps {
  project: ProjectCase | null;
  onClose: () => void;
  showViewAllLink?: boolean;
}

function getStatusPillStyle(status?: ProjectCase['status']) {
  if (status === 'In Progress') {
    return 'bg-amber-400/95 text-[#061830]';
  }
  if (status === 'Pending') {
    return 'bg-sky-200/95 text-[#061830]';
  }
  return 'bg-emerald-500/95 text-white';
}

export function ProjectDetailModal({
  project,
  onClose,
  showViewAllLink = false,
}: ProjectDetailModalProps) {
  const { openBookingModal } = useBookingModal();
  const [activeIndex, setActiveIndex] = useState(0);

  const gallery = useMemo(() => {
    if (!project) return [];
    const list = [project.image, ...(project.galleryImages || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [project]);

  useEffect(() => {
    setActiveIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && gallery.length > 1) {
        setActiveIndex((prev) => (prev + 1) % gallery.length);
      } else if (e.key === 'ArrowLeft' && gallery.length > 1) {
        setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, gallery.length, onClose]);

  const activeImage = gallery[activeIndex] || project?.image || '';
  const hasReview = Boolean(project?.clientReviewQuote && project.clientReviewQuote.trim().length > 0);
  const reviewRating = Math.max(1, Math.min(5, project?.clientReviewRating || 5));

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#061830]/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[26px] bg-white/95 backdrop-blur-xl border border-white/70 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close project details"
              onClick={onClose}
              className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Primary Gallery Stage */}
            <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
              <SmartImage
                src={activeImage}
                alt={`${project.title} — Photo ${activeIndex + 1}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 to-transparent pointer-events-none" />

              {/* Status & Date Overlay */}
              <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2 z-20">
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold shadow-xs ${getStatusPillStyle(
                    project.status
                  )}`}
                >
                  {project.status || 'Completed'}
                </span>
                {(project.completionDate || project.year) && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-xs text-[11px] font-medium text-white">
                    <Calendar className="w-3 h-3 text-[#F0AC00]" />
                    {project.completionDate || project.year}
                  </span>
                )}
              </div>

              {/* Navigation Arrows */}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous project photo"
                    onClick={() => {
                      soundEngine.playKeyClick(1);
                      setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next project photo"
                    onClick={() => {
                      soundEngine.playKeyClick(3);
                      setActiveIndex((prev) => (prev + 1) % gallery.length);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Photo Counter */}
              <div className="absolute bottom-3 right-3.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-[11px] font-mono text-white">
                <Images className="w-3.5 h-3.5 text-[#F0AC00]" />
                <span>
                  {activeIndex + 1} / {Math.max(1, gallery.length)}
                </span>
              </div>
            </div>

            {/* Thumbnail Strip (Supports 1 to 20 Photos Smoothly) */}
            {gallery.length > 1 && (
              <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5 flex items-center gap-2 overflow-x-auto">
                {gallery.map((imgUrl, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeyClick(idx % 8);
                        setActiveIndex(idx);
                      }}
                      className={`relative w-16 h-11 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        selected
                          ? 'border-[#0057A8] ring-2 ring-[#0057A8]/30 scale-105'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <SmartImage
                        src={imgUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Project Details Content */}
            <div className="p-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-[#0057A8]">
                  {project.sector} · {project.completionDate || project.year}
                </p>
                <h3 className="text-2xl font-display font-bold text-slate-900 mt-1">
                  {project.title}
                </h3>
                <p className="inline-flex items-center gap-1 text-xs text-slate-500 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#F0AC00]" />
                  {project.location}
                </p>
              </div>

              <div className="space-y-2">
                {project.fullDescription ? (
                  <>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {project.fullDescription}
                    </p>
                    <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 rounded-xl px-3.5 py-2 inline-block">
                      {project.savingsNote}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-slate-600 leading-relaxed">{project.savingsNote}</p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Solar Capacity</span>
                  <span className="font-mono font-bold text-slate-900 text-sm tabular-nums">
                    {project.capacityKw} kW
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Battery Bank</span>
                  <span className="font-mono font-bold text-slate-900 text-sm tabular-nums">
                    {project.storageKwh > 0 ? `${project.storageKwh} kWh` : 'Grid / Direct'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Annual Yield</span>
                  <span className="font-mono font-bold text-[#0057A8] text-sm tabular-nums">
                    {project.annualMwh}
                  </span>
                </div>
              </div>

              {/* Optional Client Review — Displayed ONLY when clientReviewQuote is present */}
              {hasReview && (
                <div className="rounded-2xl bg-amber-50/70 border border-amber-200/80 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#061830]">
                      <Quote className="w-3.5 h-3.5 text-[#F0AC00]" />
                      Client Project Feedback
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      {Array.from({ length: reviewRating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-[#F0AC00] text-[#F0AC00]"
                        />
                      ))}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                    “{project.clientReviewQuote}”
                  </p>
                  {project.clientReviewAuthor && (
                    <p className="text-xs font-semibold text-slate-900">
                      — {project.clientReviewAuthor}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const projectTitle = project.title;
                    const kw = project.capacityKw;
                    onClose();
                    openBookingModal({
                      serviceType: `Similar to ${projectTitle} (${kw} kW)`,
                    });
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Book Similar Solar System
                </button>
                {showViewAllLink && (
                  <Link
                    to="/projects"
                    onClick={onClose}
                    className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    View All Projects
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
