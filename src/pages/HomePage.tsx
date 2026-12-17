import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  Clock,
  ExternalLink,
  Images,
  Star,
} from 'lucide-react';
import { BRAND_ASSETS, type ProjectCase } from '../data/companyData';
import { AppointmentBookingForm } from '../components/AppointmentBookingForm';
import { SmartImage } from '../components/SmartImage';
import { useSupabase } from '../context/SupabaseContext';
import { useBookingModal } from '../context/BookingModalContext';
import { soundEngine } from '../utils/soundEngine';

const HeroSolar3D = lazy(() =>
  import('../components/HeroSolar3D').then((m) => ({ default: m.HeroSolar3D }))
);
const SolarCalculatorSuite = lazy(() =>
  import('../components/SolarCalculatorSuite').then((m) => ({ default: m.SolarCalculatorSuite }))
);
const ProjectDetailModal = lazy(() =>
  import('../components/ProjectDetailModal').then((m) => ({ default: m.ProjectDetailModal }))
);

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SURVEY_SLOTS = ['09:30 AM', '11:30 AM', '02:30 PM', '04:00 PM'];
const TILT_STYLES = [
  'lg:-rotate-2 lg:translate-y-2',
  'lg:-rotate-1 lg:translate-y-0.5',
  'lg:rotate-1 lg:translate-y-0.5',
  'lg:rotate-2 lg:translate-y-2',
];

export function HomePage() {
  const { siteContent, projects, reviews } = useSupabase();
  const { openBookingModal } = useBookingModal();

  // Hero circular orbital mode
  const [orbitIndex, setOrbitIndex] = useState(0);
  const orbits = siteContent.heroOrbits.length > 0 ? siteContent.heroOrbits : [];
  const activeOrbit = orbits[orbitIndex % Math.max(1, orbits.length)];

  // Package carousel offset
  const [pkgStart, setPkgStart] = useState(0);

  // Interactive Survey Calendar state
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // December
  const [selectedDay, setSelectedDay] = useState<number>(15);
  const [selectedSlot, setSelectedSlot] = useState<string>('11:30 AM');

  // Client reviews carousel offset
  const [reviewOffset, setReviewOffset] = useState(0);

  // Interactive Project Detail Modal state when clicking marquee slide cards
  const [selectedProject, setSelectedProject] = useState<ProjectCase | null>(null);

  // Defer loading heavy WebGL Three.js scene until user approaches section
  const labContainerRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoadLab, setShouldLoadLab] = useState(false);

  useEffect(() => {
    if (shouldLoadLab) return;
    const node = labContainerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoadLab(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadLab(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoadLab]);

  const visiblePackages = useMemo(() => {
    const pkgs = siteContent.packages;
    if (pkgs.length === 0) return [];
    const res = [];
    const count = Math.min(3, pkgs.length);
    for (let i = 0; i < count; i++) {
      res.push(pkgs[(pkgStart + i) % pkgs.length]);
    }
    return res;
  }, [pkgStart, siteContent.packages]);

  const activeReviewsList = useMemo(() => {
    const filtered = reviews.filter((r) => r.visible);
    return filtered.length > 0 ? filtered : reviews;
  }, [reviews]);

  const visibleReviews = useMemo(() => {
    if (activeReviewsList.length === 0) return [];
    const count = Math.min(4, activeReviewsList.length);
    const res = [];
    for (let i = 0; i < count; i++) {
      res.push({
        review: activeReviewsList[(reviewOffset + i) % activeReviewsList.length],
        tilt: TILT_STYLES[i % TILT_STYLES.length],
      });
    }
    return res;
  }, [reviewOffset, activeReviewsList]);

  // Calendar grid generation
  const calendarDays = useMemo(() => {
    const firstDayJs = new Date(calYear, calMonth, 1).getDay();
    const mondayOffset = (firstDayJs + 6) % 7;
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; status: 'empty' | 'available' | 'busy' | 'selected' }> =
      [];

    for (let i = 0; i < mondayOffset; i++) {
      cells.push({ day: null, status: 'empty' });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const weekday = (mondayOffset + d - 1) % 7;
      // Sunday closed (weekday === 6), plus a couple booked dates
      const isBusy = weekday === 6 || d === 10 || d === 24;
      const status = d === selectedDay ? 'selected' : isBusy ? 'busy' : 'available';
      cells.push({ day: d, status });
    }
    return cells;
  }, [calYear, calMonth, selectedDay]);

  const shiftMonth = (delta: number) => {
    soundEngine.playKeyClick(delta > 0 ? 4 : 2);
    const next = new Date(calYear, calMonth + delta, 1);
    setCalYear(next.getFullYear());
    setCalMonth(next.getMonth());
    setSelectedDay(14);
  };

  const formattedSelectedIsoDate = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(
    selectedDay
  ).padStart(2, '0')}`;

  const marqueeProjects = [...projects, ...projects];

  return (
    <div className="bg-white text-slate-900">
      {/* 1. ROUNDED ARCHITECTURAL HERO FRAME */}
      <section className="px-3 sm:px-6 pt-3 sm:pt-5 pb-10">
        <div className="max-w-[1340px] mx-auto relative rounded-[26px] sm:rounded-[32px] overflow-hidden min-h-[580px] sm:min-h-[650px] bg-[#061830] shadow-xl">
          <SmartImage
            src={siteContent.heroBgImage}
            fallbackSrc={BRAND_ASSETS.images.skarduVilla}
            alt={`${siteContent.companyName} Solar PV Residence`}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061830]/90 via-[#061830]/35 to-[#061830]/60" />

          <div className="relative z-10 min-h-[580px] sm:min-h-[650px] p-6 sm:p-10 lg:p-14 flex flex-col justify-between pt-28 sm:pt-32">
            {/* Top-Right Subtext Lead */}
            <div className="flex justify-end">
              <p className="max-w-xs text-right text-xs sm:text-sm text-white/90 leading-relaxed font-normal">
                {siteContent.heroSubtext}
              </p>
            </div>

            {/* Bottom Split: Left Display Title + Right Circular Orbital Showcase */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mt-8">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7"
              >
                <h1
                  className="font-display font-medium tracking-tight text-white leading-[1.03]"
                  style={{ fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)', textWrap: 'balance' }}
                >
                  {siteContent.heroHeadlineLine1}
                  <br />
                  {siteContent.heroHeadlineLine2}
                  <br />
                  {siteContent.heroHeadlineLine3}
                </h1>
              </motion.div>

              {/* Circular Orbital Inset */}
              {activeOrbit && (
                <div className="lg:col-span-5 flex justify-start lg:justify-end">
                  <div className="relative flex items-center">
                    <div className="flex flex-col justify-between h-[180px] sm:h-[210px] mr-3 sm:mr-4 text-right z-10 py-2">
                      {orbits.map((mode, idx) => {
                        const active = idx === orbitIndex % orbits.length;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playKeyClick(idx + 4);
                              setOrbitIndex(idx);
                            }}
                            className={`group flex items-center justify-end gap-2.5 text-xs sm:text-sm transition-colors cursor-pointer ${
                              active
                                ? 'text-[#F0AC00] font-semibold'
                                : 'text-white/85 hover:text-white'
                            }`}
                          >
                            <span>{mode.label}</span>
                            <span
                              className={`w-2.5 h-2.5 rounded-full border-2 transition-transform ${
                                active
                                  ? 'bg-[#F0AC00] border-white scale-125'
                                  : 'bg-white border-white/80 group-hover:scale-110'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative w-[190px] h-[190px] sm:w-[230px] sm:h-[230px] rounded-full p-2 border border-white/55">
                      <div className="w-full h-full rounded-full overflow-hidden bg-slate-800 relative">
                        <SmartImage
                          src={activeOrbit.image}
                          fallbackSrc={BRAND_ASSETS.images.commercialArray}
                          alt={activeOrbit.caption}
                          loading="eager"
                          className="w-full h-full object-cover transition-opacity duration-300"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 py-2 text-center">
                          <span className="text-[11px] font-medium text-white">
                            {activeOrbit.caption}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. PACKAGE CAROUSEL (LEFT) + SOLAR SURVEY AVAILABILITY CALENDAR (RIGHT) */}
      <section className="py-10 sm:py-14 max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 Cols: 3-Card Package Strip + Title + Booking Modal CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {visiblePackages.map((pkg) => (
                <Link
                  key={pkg.id}
                  to={pkg.to}
                  onClick={() => soundEngine.playKeyClick(2)}
                  className="group relative rounded-2xl overflow-hidden aspect-[4/3.6] bg-slate-200 block"
                >
                  <SmartImage
                    src={pkg.image}
                    alt={pkg.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/25" />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/25 backdrop-blur-xs text-[11px] font-medium text-white">
                    Detail
                  </span>
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-sm font-semibold text-white leading-tight">{pkg.title}</p>
                    <p className="text-[11px] text-white/75 truncate mt-0.5">{pkg.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
              <div className="max-w-md space-y-2.5">
                <h2
                  className="text-2xl sm:text-3xl font-display font-semibold text-slate-900 tracking-tight leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {siteContent.packagesHeading}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {siteContent.packagesSubtext}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => openBookingModal()}
                    className="inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full border border-slate-300 hover:border-[#0057A8] text-xs font-semibold text-slate-900 transition-colors cursor-pointer"
                  >
                    <span>{siteContent.packagesCtaLabel || 'Booking'}</span>
                    <span className="w-7 h-7 rounded-full bg-[#061830] text-[#F0AC00] flex items-center justify-center">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Previous solar packages"
                  onClick={() => {
                    soundEngine.playKeyClick(1);
                    setPkgStart(
                      (prev) =>
                        (prev - 1 + siteContent.packages.length) %
                        Math.max(1, siteContent.packages.length)
                    );
                  }}
                  className="w-9 h-9 rounded-full border border-slate-300 hover:border-[#0057A8] flex items-center justify-center text-slate-600 hover:text-[#0057A8] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next solar packages"
                  onClick={() => {
                    soundEngine.playKeyClick(3);
                    setPkgStart(
                      (prev) => (prev + 1) % Math.max(1, siteContent.packages.length)
                    );
                  }}
                  className="w-9 h-9 rounded-full border border-slate-300 hover:border-[#0057A8] flex items-center justify-center text-slate-600 hover:text-[#0057A8] transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Solar Survey Availability Calendar */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-medium text-slate-900 text-center lg:text-left">
              {siteContent.calendarHeading}
            </h2>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => shiftMonth(-1)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-semibold text-slate-900">
                  {MONTH_NAMES[calMonth]} {calYear}
                </span>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => shiftMonth(1)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-400">
                {WEEKDAYS.map((w, idx) => (
                  <span key={`${w}-${idx}`}>{w}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-mono">
                {calendarDays.map((cell, idx) => {
                  if (cell.day === null) {
                    return <span key={`empty-${idx}`} className="h-9" />;
                  }
                  const isSelected = cell.status === 'selected';
                  const isBusy = cell.status === 'busy';
                  return (
                    <button
                      key={`day-${cell.day}`}
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        soundEngine.playKeyClick(cell.day! % 10);
                        setSelectedDay(cell.day!);
                      }}
                      className={`h-9 rounded-full flex items-center justify-center transition-all tabular-nums ${
                        isSelected
                          ? 'bg-[#0057A8] text-white font-bold shadow-sm scale-105'
                          : isBusy
                            ? 'bg-amber-100/75 text-amber-800 cursor-not-allowed'
                            : 'hover:bg-[#F0AC00]/20 text-slate-800 font-medium cursor-pointer'
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>

              {/* Available Engineer Survey Slots + Prominent Confirm Date Button */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1 font-medium text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-[#0057A8]" />
                    Consultation Slots ({MONTH_NAMES[calMonth].slice(0, 3)} {selectedDay})
                  </span>
                  <span className="font-mono text-emerald-700 font-semibold">Team Available</span>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {SURVEY_SLOTS.map((slot, sIdx) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeyClick(sIdx + 2);
                        setSelectedSlot(slot);
                      }}
                      className={`py-1.5 rounded-lg text-[11px] font-mono transition-colors ${
                        selectedSlot === slot
                          ? 'bg-[#061830] text-[#F0AC00] font-semibold'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>

                <motion.button
                  key={`${formattedSelectedIsoDate}-${selectedSlot}`}
                  initial={{ scale: 0.98 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.2 }}
                  type="button"
                  onClick={() => {
                    soundEngine.playSuccessChime();
                    openBookingModal({
                      preferredDate: formattedSelectedIsoDate,
                      serviceType: `Solar Site Survey (${selectedSlot})`,
                    });
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <CalendarCheck2 className="w-4 h-4 text-[#F0AC00]" />
                  <span>
                    Confirm Date ({MONTH_NAMES[calMonth].slice(0, 3)} {selectedDay} · {selectedSlot})
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 5-CARD STAGGERED HEIGHT SHOWCASE */}
      <section className="py-14 max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <p className="max-w-xs text-xs sm:text-sm text-slate-500 leading-relaxed">
            {siteContent.facilitiesLeadText}
          </p>
          <h2
            className="text-2xl sm:text-4xl font-display font-medium text-slate-900 tracking-tight md:text-right max-w-md"
            style={{ textWrap: 'balance' }}
          >
            {siteContent.facilitiesHeading}
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 items-center">
          {siteContent.facilities.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className={idx === 2 ? 'col-span-2 sm:col-span-1' : ''}
            >
              <Link
                to={item.to}
                onClick={() => soundEngine.playKeyClick(idx)}
                className={`group relative block rounded-2xl overflow-hidden bg-slate-200 h-[260px] ${item.heightClass}`}
              >
                <SmartImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute bottom-4 left-4 text-sm font-medium text-white">
                  {item.title}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/equipment"
            onClick={() => soundEngine.playKeyClick(4)}
            className="inline-block px-6 py-2 rounded-full border border-slate-300 hover:border-[#0057A8] text-xs font-semibold text-slate-800 hover:text-[#0057A8] transition-colors"
          >
            {siteContent.facilitiesCtaLabel || 'See All'}
          </Link>
        </div>
      </section>

      {/* 4. 4-PHOTO ASYMMETRIC MOSAIC */}
      <section className="py-14 max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <h2
            className="text-2xl sm:text-4xl font-display font-medium text-slate-900 tracking-tight max-w-md"
            style={{ textWrap: 'balance' }}
          >
            {siteContent.terrainHeading}
          </h2>
          <div className="max-w-sm space-y-3">
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {siteContent.terrainDescription}
            </p>
            <Link
              to="/projects"
              onClick={() => soundEngine.playKeyClick(3)}
              className="inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full border border-slate-300 hover:border-[#0057A8] text-xs font-semibold text-slate-900 transition-colors"
            >
              <span>{siteContent.terrainCtaLabel || 'More Info'}</span>
              <span className="w-7 h-7 rounded-full bg-[#061830] text-[#F0AC00] flex items-center justify-center">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-4 h-[320px] md:h-[440px] rounded-2xl overflow-hidden bg-slate-200 relative group">
            <SmartImage
              src={siteContent.terrainImageLeft}
              alt="Residential solar roof installation in Skardu"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          <div className="md:col-span-4 grid grid-rows-2 gap-4 h-[380px] md:h-[440px]">
            <div className="rounded-2xl overflow-hidden bg-slate-200 relative group">
              <SmartImage
                src={siteContent.terrainImageTopCenter}
                alt="High-efficiency monocrystalline solar cells"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="rounded-2xl overflow-hidden bg-slate-200 relative group">
              <SmartImage
                src={siteContent.terrainImageBottomCenter}
                alt={`${siteContent.leadEngineerName} conducting solar inspection`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>

          <div className="md:col-span-4 h-[320px] md:h-[440px] rounded-2xl overflow-hidden bg-slate-200 relative group">
            <SmartImage
              src={siteContent.terrainImageRight}
              alt="Industrial solar microgrid in Baltistan valley"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE 3D SOLAR EXPLORER & SOUND-ENABLED CALCULATOR LAB */}
      <section ref={labContainerRef} className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-12">
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold text-[#0057A8] tracking-wide mb-1">
                  {siteContent.labKicker}
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-display font-semibold text-slate-900 tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {siteContent.labHeading}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm">
                {siteContent.labSubtext}
              </p>
            </div>

            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-lg h-[520px] sm:h-[580px] bg-[#061830]">
              {shouldLoadLab ? (
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center text-white/75 text-xs font-medium">
                      Loading 3D Solar Array Explorer…
                    </div>
                  }
                >
                  <HeroSolar3D />
                </Suspense>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/75 text-xs">
                  <span>Interactive 3D Solar Lab</span>
                </div>
              )}
            </div>
          </div>

          <div id="calculator">
            {shouldLoadLab ? (
              <Suspense
                fallback={
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                    Loading Solar Calculator…
                  </div>
                }
              >
                <SolarCalculatorSuite compact />
              </Suspense>
            ) : null}
          </div>
        </div>
      </section>

      {/* LEFT-TO-RIGHT CLICKABLE PROJECT SLIDE REEL (Opens Multi-Photo Case Modal) */}
      <section className="py-10 bg-white overflow-hidden border-b border-slate-100">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 mb-4 flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-500">
            {siteContent.pageExtras.projectsReelCaption}
          </p>
          <Link to="/projects" className="text-xs font-semibold text-[#0057A8] hover:underline">
            All Case Studies →
          </Link>
        </div>

        <div className="marquee-pause overflow-hidden">
          <div className="flex gap-4 w-max animate-marquee-ltr">
            {marqueeProjects.map((project, idx) => {
              const photoCount = Math.max(
                1,
                new Set([project.image, ...(project.galleryImages || [])].filter(Boolean)).size
              );
              return (
                <button
                  type="button"
                  key={`slide-${project.id}-${idx}`}
                  onClick={() => {
                    soundEngine.playKeyClick(idx % 6);
                    setSelectedProject(project);
                  }}
                  className="w-[290px] shrink-0 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden hover:border-[#0057A8] hover:shadow-md transition-all text-left cursor-pointer"
                >
                  <div className="aspect-[16/10] bg-slate-200 overflow-hidden relative">
                    <SmartImage
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                    {project.status && project.status !== 'Completed' && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-400 text-[#061830] text-[10px] font-bold">
                        {project.status}
                      </span>
                    )}
                    {photoCount > 1 && (
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-[10px] font-mono text-white">
                        <Images className="w-3 h-3 text-[#F0AC00]" />
                        {photoCount}
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{project.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">{project.location}</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#0057A8] shrink-0 tabular-nums">
                      {project.capacityKw} kW
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. TILTED GOOGLE MAPS CLIENT REVIEWS ("The Words of Our Clients!") */}
      <section className="py-16 bg-slate-50/70 overflow-hidden border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-2.5">
            <a
              href={siteContent.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#0057A8] hover:underline"
            >
              <span className="inline-flex items-center gap-0.5 text-[#F0AC00]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="w-3.5 h-3.5 fill-[#F0AC00]" />
                ))}
              </span>
              <span className="font-mono">{siteContent.googleMapsRating}</span>
              <span>· {siteContent.googleMapsReviewCount}</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <h2 className="text-3xl sm:text-4xl font-display font-semibold text-slate-900 tracking-tight">
              {siteContent.reviewsHeading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {siteContent.reviewsSubtext}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch pb-4">
            {visibleReviews.map(({ review, tilt }, idx) => {
              const initials = review.name
                .split(' ')
                .map((w) => w[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();
              return (
                <motion.a
                  key={`${review.id}-${idx}`}
                  href={review.reviewUrl || siteContent.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => soundEngine.playKeyClick(idx + 3)}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className={`group rounded-2xl bg-white border border-slate-200/90 hover:border-[#0057A8] p-6 shadow-sm hover:shadow-md flex flex-col justify-between gap-5 transition-all duration-300 hover:rotate-0 hover:-translate-y-1.5 ${tilt}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <p className="text-xs font-medium text-[#0057A8] truncate">
                        {review.location}
                      </p>
                      <span className="inline-flex items-center gap-0.5 text-amber-500 shrink-0">
                        {Array.from({ length: Math.min(5, Math.max(1, review.rating)) }).map(
                          (_, s) => (
                            <Star key={s} className="w-3 h-3 fill-[#F0AC00] text-[#F0AC00]" />
                          )
                        )}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      “{review.quote}”
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#061830] text-[#F0AC00] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        {initials || 'PM'}
                      </div>
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-900 truncate">
                          {review.name}
                        </span>
                        <span className="block text-[10px] text-slate-400 truncate">
                          {review.dateLabel || 'Google Maps Review'}
                        </span>
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0057A8] shrink-0" />
                  </div>
                </motion.a>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous client testimonials"
              onClick={() => {
                soundEngine.playKeyClick(1);
                setReviewOffset(
                  (prev) =>
                    (prev - 1 + activeReviewsList.length) %
                    Math.max(1, activeReviewsList.length)
                );
              }}
              className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:border-[#0057A8] flex items-center justify-center text-slate-600 hover:text-[#0057A8] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next client testimonials"
              onClick={() => {
                soundEngine.playKeyClick(3);
                setReviewOffset(
                  (prev) => (prev + 1) % Math.max(1, activeReviewsList.length)
                );
              }}
              className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:border-[#0057A8] flex items-center justify-center text-slate-600 hover:text-[#0057A8] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={siteContent.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0057A8] hover:underline"
            >
              View All on Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* 7. APPOINTMENT BOOKING & SKARDU SITE SURVEY SECTION */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold text-[#0057A8] tracking-wide">
              {siteContent.pageExtras.homeBookingKicker}
            </p>
            <h2
              className="text-2xl sm:text-3xl font-display font-semibold text-slate-900 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {siteContent.pageExtras.homeBookingHeading}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {siteContent.leadEngineerBio}
            </p>

            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white">
              <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
                <SmartImage
                  src={siteContent.terrainImageBottomCenter}
                  alt={`${siteContent.companyName} Engineering Team`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 text-xs text-slate-600 space-y-1">
                <p className="font-semibold text-slate-900">
                  Islamabad: {siteContent.pageExtras.islamabadAddress}
                </p>
                <p className="font-semibold text-slate-900">
                  Skardu: {siteContent.pageExtras.skarduAddress}
                </p>
                <p>
                  Hours: {siteContent.hours} · Contact: {siteContent.whatsappNumber}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <AppointmentBookingForm />
          </div>
        </div>
      </section>

      {/* MULTI-PHOTO PROJECT DETAIL MODAL */}
      {selectedProject && (
        <Suspense fallback={null}>
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            showViewAllLink
          />
        </Suspense>
      )}
    </div>
  );
}
