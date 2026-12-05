import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { BRAND_ASSETS, COMPANY_INFO, PROJECTS } from '../data/companyData';
import { HeroSolar3D } from '../components/HeroSolar3D';
import { SolarCalculatorSuite } from '../components/SolarCalculatorSuite';
import { AppointmentBookingForm } from '../components/AppointmentBookingForm';
import { soundEngine } from '../utils/soundEngine';

const HERO_ORBIT_MODES = [
  {
    id: 'high-yield',
    label: 'High-Yield',
    image: BRAND_ASSETS.images.panelDetail,
    caption: 'N-Type TOPCon Bifacial Modules',
  },
  {
    id: 'all-season',
    label: 'All-Season',
    image: BRAND_ASSETS.images.commercialArray,
    caption: '5400 Pa Snow-Load Mounting',
  },
  {
    id: 'zero-outage',
    label: 'Zero-Outage',
    image: BRAND_ASSETS.images.equipmentShowroom,
    caption: 'IP65 Hybrid & LiFePO4 Backup',
  },
] as const;

const PACKAGE_CARDS = [
  {
    id: 'pkg-5kw',
    title: '5 kW Home Hybrid',
    subtitle: 'Ideal for 4–6 room residences',
    image: BRAND_ASSETS.images.skarduVilla,
    to: '/services',
  },
  {
    id: 'pkg-10kw',
    title: '10 kW Villa Pro',
    subtitle: 'Full heating & kitchen autonomy',
    image: BRAND_ASSETS.images.equipmentShowroom,
    to: '/calculators',
  },
  {
    id: 'pkg-35kw',
    title: '35 kW Commercial',
    subtitle: 'Hotels, plazas & clinics',
    image: BRAND_ASSETS.images.commercialArray,
    to: '/projects',
  },
  {
    id: 'pkg-65kw',
    title: '65 kW Industrial',
    subtitle: 'Cold storage & crushers',
    image: BRAND_ASSETS.images.industrialMicrogrid,
    to: '/projects',
  },
  {
    id: 'pkg-supply',
    title: 'Tier-1 Equipment',
    subtitle: 'Panels, inverters & batteries',
    image: BRAND_ASSETS.images.panelDetail,
    to: '/equipment',
  },
  {
    id: 'pkg-audit',
    title: 'Site Engineering',
    subtitle: 'Consulting & maintenance',
    image: BRAND_ASSETS.images.engineerInspection,
    to: '/services',
  },
];

const STAGGERED_FACILITIES = [
  {
    title: 'Residential PV',
    image: BRAND_ASSETS.images.skarduVilla,
    heightClass: 'lg:h-[250px]',
    to: '/services',
  },
  {
    title: 'Hybrid Inverters',
    image: BRAND_ASSETS.images.equipmentShowroom,
    heightClass: 'lg:h-[295px]',
    to: '/equipment',
  },
  {
    title: 'LiFePO4 & Cells',
    image: BRAND_ASSETS.images.panelDetail,
    heightClass: 'lg:h-[355px]',
    to: '/equipment',
  },
  {
    title: 'Commercial Arrays',
    image: BRAND_ASSETS.images.commercialArray,
    heightClass: 'lg:h-[295px]',
    to: '/projects',
  },
  {
    title: 'Site Maintenance',
    image: BRAND_ASSETS.images.engineerInspection,
    heightClass: 'lg:h-[250px]',
    to: '/services',
  },
];

const CLIENT_REVIEWS = [
  {
    name: 'Haji Akbar Khan',
    location: 'College Road, Skardu',
    initials: 'AK',
    quote:
      'Pak Macron installed our 35 kW lodge solar system cleanly before tourist season. Our diesel generator runtime dropped almost to zero.',
    tilt: 'lg:-rotate-2 lg:translate-y-3',
  },
  {
    name: 'Dr. Fatima Batool',
    location: 'Shigar, Baltistan',
    initials: 'FB',
    quote:
      'Our diagnostic clinic needed zero-millisecond power backup for lab machines. Engineer Ikhlaq Hussain sized the LiFePO4 bank accurately.',
    tilt: 'lg:-rotate-1 lg:translate-y-1',
  },
  {
    name: 'Tariq Mehmood',
    location: 'Tufail Colony, Skardu',
    initials: 'TM',
    quote:
      'Clean galvanized mounting, neat DC/AC breaker box, and genuine 585W panels. Even in winter sun, our home stays comfortably powered.',
    tilt: 'lg:rotate-0 lg:translate-y-0',
  },
  {
    name: 'Ghulam Abbas',
    location: 'Lower Kachura, Skardu',
    initials: 'GA',
    quote:
      'Running fruit cold storage on solar seemed complex until Pak Macron executed the 65 kW microgrid on schedule with full testing.',
    tilt: 'lg:rotate-1 lg:translate-y-1',
  },
  {
    name: 'Zainab Bano',
    location: 'Satellite Town, Skardu',
    initials: 'ZB',
    quote:
      'Fast local maintenance support and honest pricing. Having a responsive Skardu engineering team on College Road makes all the difference.',
    tilt: 'lg:rotate-2 lg:translate-y-3',
  },
];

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

export function HomePage() {
  const navigate = useNavigate();

  // Hero circular orbital mode
  const [orbitIndex, setOrbitIndex] = useState(0);
  const activeOrbit = HERO_ORBIT_MODES[orbitIndex];

  // Package carousel offset
  const [pkgStart, setPkgStart] = useState(0);

  // Interactive Survey Calendar state (default December 2026)
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // 0-indexed (11 = December)
  const [selectedDay, setSelectedDay] = useState<number>(15);

  // Client reviews carousel offset
  const [reviewOffset, setReviewOffset] = useState(0);

  const visiblePackages = useMemo(() => {
    const res = [];
    for (let i = 0; i < 3; i++) {
      res.push(PACKAGE_CARDS[(pkgStart + i) % PACKAGE_CARDS.length]);
    }
    return res;
  }, [pkgStart]);

  const visibleReviews = useMemo(() => {
    const res = [];
    for (let i = 0; i < 4; i++) {
      res.push(CLIENT_REVIEWS[(reviewOffset + i) % CLIENT_REVIEWS.length]);
    }
    return res;
  }, [reviewOffset]);

  // Calendar grid generation
  const calendarDays = useMemo(() => {
    const firstDayJs = new Date(calYear, calMonth, 1).getDay(); // 0=Sun..6=Sat
    const mondayOffset = (firstDayJs + 6) % 7; // Convert to Mon=0..Sun=6
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; status: 'empty' | 'available' | 'busy' | 'selected' }> =
      [];

    for (let i = 0; i < mondayOffset; i++) {
      cells.push({ day: null, status: 'empty' });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const weekday = (mondayOffset + d - 1) % 7;
      // Sunday closed (weekday === 6), plus a couple busy engineering days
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

  const marqueeProjects = [...PROJECTS, ...PROJECTS];

  return (
    <div className="bg-white text-slate-900">
      {/* 1. ROUNDED ARCHITECTURAL HERO FRAME (Matches Reference Composition) */}
      <section className="px-3 sm:px-6 pt-3 sm:pt-5 pb-10">
        <div className="max-w-[1340px] mx-auto relative rounded-[26px] sm:rounded-[32px] overflow-hidden min-h-[580px] sm:min-h-[650px] bg-[#061830] shadow-xl">
          <img
            src={BRAND_ASSETS.images.skarduVilla}
            alt="Pak Macron Solar PV Residence in Skardu"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Measured editorial contrast scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#061830]/90 via-[#061830]/35 to-[#061830]/60" />

          {/* Hero Inner Content Grid */}
          <div className="relative z-10 min-h-[580px] sm:min-h-[650px] p-6 sm:p-10 lg:p-14 flex flex-col justify-between pt-28 sm:pt-32">
            {/* Top-Right Subtext Lead */}
            <div className="flex justify-end">
              <p className="max-w-xs text-right text-xs sm:text-sm text-white/90 leading-relaxed font-normal">
                Ready for Zero Load-Shedding? Schedule Your Skardu Site Survey and Switch to Clean
                Baltistan Solar Power.
              </p>
            </div>

            {/* Bottom Split: Left Giant Display Title + Right Circular Orbital Showcase */}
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
                  Power Your
                  <br />
                  Skardu Property
                  <br />
                  Today!
                </h1>
              </motion.div>

              {/* Circular Orbital Inset matching the reference circle + arc + 3 dots */}
              <div className="lg:col-span-5 flex justify-start lg:justify-end">
                <div className="relative flex items-center">
                  {/* Left Curved Label Nodes */}
                  <div className="flex flex-col justify-between h-[180px] sm:h-[210px] mr-3 sm:mr-4 text-right z-10 py-2">
                    {HERO_ORBIT_MODES.map((mode, idx) => {
                      const active = idx === orbitIndex;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playKeyClick(idx + 4);
                            setOrbitIndex(idx);
                          }}
                          className={`group flex items-center justify-end gap-2.5 text-xs sm:text-sm transition-colors ${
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

                  {/* Circular Photo Frame with Outer Orbital Ring */}
                  <div className="relative w-[190px] h-[190px] sm:w-[230px] sm:h-[230px] rounded-full p-2 border border-white/55">
                    <div className="w-full h-full rounded-full overflow-hidden bg-slate-800 relative">
                      <img
                        src={activeOrbit.image}
                        alt={activeOrbit.caption}
                        referrerPolicy="no-referrer"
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
            </div>
          </div>
        </div>
      </section>

      {/* 2. PACKAGE CAROUSEL (LEFT) + LIVE AVAILABILITY CALENDAR (RIGHT) */}
      <section className="py-10 sm:py-14 max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 Cols: 3-Card Package Strip + Title + Booking CTA + Arrows */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {visiblePackages.map((pkg) => (
                <Link
                  key={pkg.id}
                  to={pkg.to}
                  onClick={() => soundEngine.playKeyClick(2)}
                  className="group relative rounded-2xl overflow-hidden aspect-[4/3.6] bg-slate-200 block"
                >
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    referrerPolicy="no-referrer"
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
                  Choose the Best Solar System for Your Property!
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Engineered for residential homes, hotels, and cold storages in Skardu since{' '}
                  {COMPANY_INFO.foundedYear} with Tier-1 panels and warranty-backed inverters.
                </p>
                <div className="pt-1">
                  <Link
                    to="/book"
                    onClick={() => soundEngine.playKeyClick(5)}
                    className="inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full border border-slate-300 hover:border-[#0057A8] text-xs font-semibold text-slate-900 transition-colors"
                  >
                    <span>Booking</span>
                    <span className="w-7 h-7 rounded-full bg-[#061830] text-[#F0AC00] flex items-center justify-center">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </div>
              </div>

              {/* Carousel Navigation Arrows */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Previous solar packages"
                  onClick={() => {
                    soundEngine.playKeyClick(1);
                    setPkgStart((prev) => (prev - 1 + PACKAGE_CARDS.length) % PACKAGE_CARDS.length);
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
                    setPkgStart((prev) => (prev + 1) % PACKAGE_CARDS.length);
                  }}
                  className="w-9 h-9 rounded-full border border-slate-300 hover:border-[#0057A8] flex items-center justify-center text-slate-600 hover:text-[#0057A8] transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Interactive Survey Availability Calendar */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-medium text-slate-900 text-center lg:text-left">
              Check Survey Availability On This Calendar
            </h2>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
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

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-400 mb-2">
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
                      className={`h-9 rounded-full flex items-center justify-center transition-colors tabular-nums ${
                        isSelected
                          ? 'bg-[#0057A8] text-white font-bold shadow-xs'
                          : isBusy
                            ? 'bg-amber-100/70 text-amber-800 cursor-not-allowed'
                            : 'hover:bg-[#F0AC00]/20 text-slate-800 font-medium'
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  Selected:{' '}
                  <strong className="text-slate-900 font-mono">
                    {MONTH_NAMES[calMonth].slice(0, 3)} {selectedDay}, {calYear}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSuccessChime();
                    const mm = String(calMonth + 1).padStart(2, '0');
                    const dd = String(selectedDay).padStart(2, '0');
                    navigate(`/book?date=${calYear}-${mm}-${dd}`);
                  }}
                  className="text-xs font-semibold text-[#0057A8] hover:text-[#D99500] inline-flex items-center gap-1"
                >
                  Confirm Date <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 5-CARD STAGGERED HEIGHT SHOWCASE ("Premier Solar Systems & Services") */}
      <section className="py-14 max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <p className="max-w-xs text-xs sm:text-sm text-slate-500 leading-relaxed">
            Experience dependable solar performance tailored to Skardu homes, commercial lodges,
            and high-load facilities.
          </p>
          <h2
            className="text-2xl sm:text-4xl font-display font-medium text-slate-900 tracking-tight md:text-right max-w-md"
            style={{ textWrap: 'balance' }}
          >
            Premier Solar Systems and Engineering Services
          </h2>
        </div>

        {/* 5 Staggered Vertical Photo Cards (Center Tallest, Flanking Medium, Outer Shorter) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 items-center">
          {STAGGERED_FACILITIES.map((item, idx) => (
            <motion.div
              key={item.title}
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
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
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
            See All
          </Link>
        </div>
      </section>

      {/* 4. 4-PHOTO ASYMMETRIC MOSAIC ("Engineered for Skardu's Terrain and Climate") */}
      <section className="py-14 max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <h2
            className="text-2xl sm:text-4xl font-display font-medium text-slate-900 tracking-tight max-w-md"
            style={{ textWrap: 'balance' }}
          >
            Engineered for Skardu’s Terrain and Climate
          </h2>
          <div className="max-w-sm space-y-3">
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Led by Solar Project Engineer {COMPANY_INFO.leadEngineer.name} (
              {COMPANY_INFO.leadEngineer.experience}), every array is built for Baltistan sun and
              snow loads.
            </p>
            <Link
              to="/projects"
              onClick={() => soundEngine.playKeyClick(3)}
              className="inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full border border-slate-300 hover:border-[#0057A8] text-xs font-semibold text-slate-900 transition-colors"
            >
              <span>More Info</span>
              <span className="w-7 h-7 rounded-full bg-[#061830] text-[#F0AC00] flex items-center justify-center">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-4 h-[320px] md:h-[440px] rounded-2xl overflow-hidden bg-slate-200 relative group">
            <img
              src={BRAND_ASSETS.images.skarduVilla}
              alt="Residential solar roof installation in Skardu"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          <div className="md:col-span-4 grid grid-rows-2 gap-4 h-[380px] md:h-[440px]">
            <div className="rounded-2xl overflow-hidden bg-slate-200 relative group">
              <img
                src={BRAND_ASSETS.images.panelDetail}
                alt="High-efficiency monocrystalline solar cells"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="rounded-2xl overflow-hidden bg-slate-200 relative group">
              <img
                src={BRAND_ASSETS.images.engineerInspection}
                alt="Engineer Ikhlaq Hussain conducting solar inspection"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>

          <div className="md:col-span-4 h-[320px] md:h-[440px] rounded-2xl overflow-hidden bg-slate-200 relative group">
            <img
              src={BRAND_ASSETS.images.industrialMicrogrid}
              alt="Industrial solar microgrid in Baltistan valley"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE 3D SOLAR EXPLORER & SOUND-ENABLED CALCULATOR LAB (Mid-to-Lower Home) */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-12">
          {/* 3D Interactive Solar & Battery Station */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold text-[#0057A8] tracking-wide mb-1">
                  Interactive 3D System Visualizer
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-display font-semibold text-slate-900 tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Inspect Our 3D Solar Array & Storage Architecture
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm">
                Drag to orbit, adjust the Skardu sun angle, and switch between 5 kW, 15 kW, and 50
                kW configurations.
              </p>
            </div>

            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-lg h-[520px] sm:h-[580px]">
              <HeroSolar3D />
            </div>
          </div>

          {/* Sound-Enabled Solar & Load Calculator Suite */}
          <div id="calculator">
            <SolarCalculatorSuite compact />
          </div>
        </div>
      </section>

      {/* LEFT-TO-RIGHT SMOOTH PROJECT SLIDE REEL */}
      <section className="py-10 bg-white overflow-hidden border-b border-slate-100">
        <div className="marquee-pause overflow-hidden">
          <div className="flex gap-4 w-max animate-marquee-ltr">
            {marqueeProjects.map((project, idx) => (
              <Link
                key={`slide-${project.id}-${idx}`}
                to="/projects"
                onClick={() => soundEngine.playKeyClick(idx % 6)}
                className="w-[290px] shrink-0 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden hover:border-[#0057A8] transition-colors"
              >
                <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{project.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">{project.location}</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0057A8] shrink-0">
                    {project.capacityKw} kW
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TILTED CLIENT TESTIMONIALS CAROUSEL ("The Words of Our Clients!") */}
      <section className="py-16 bg-slate-50/70 overflow-hidden border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-lg mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-display font-semibold text-slate-900 tracking-tight">
              The Words of Our Clients!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2.5 leading-relaxed">
              From residential hybrid roofs in Tufail Colony to commercial microgrids across
              Baltistan, hear directly from our customers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch pb-4">
            {visibleReviews.map((review) => (
              <div
                key={review.name}
                className={`rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm flex flex-col justify-between gap-5 transition-transform duration-300 ${review.tilt}`}
              >
                <div>
                  <p className="text-xs font-medium text-[#0057A8] mb-3">{review.location}</p>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {review.quote}
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-[#061830] text-[#F0AC00] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {review.initials}
                  </div>
                  <span className="text-sm font-semibold text-slate-900">{review.name}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-2.5">
            <button
              type="button"
              aria-label="Previous client testimonials"
              onClick={() => {
                soundEngine.playKeyClick(1);
                setReviewOffset(
                  (prev) => (prev - 1 + CLIENT_REVIEWS.length) % CLIENT_REVIEWS.length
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
                setReviewOffset((prev) => (prev + 1) % CLIENT_REVIEWS.length);
              }}
              className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:border-[#0057A8] flex items-center justify-center text-slate-600 hover:text-[#0057A8] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. APPOINTMENT BOOKING & SKARDU SITE SURVEY SECTION */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold text-[#0057A8] tracking-wide">
              Visit or Schedule Our Team
            </p>
            <h2
              className="text-2xl sm:text-3xl font-display font-semibold text-slate-900 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Book a Site Survey with Engineer {COMPANY_INFO.leadEngineer.name}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {COMPANY_INFO.leadEngineer.bio}
            </p>

            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white">
              <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
                <img
                  src={BRAND_ASSETS.images.engineerInspection}
                  alt="Ikhlaq Hussain Solar Project Engineer in Skardu"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 text-xs text-slate-600 space-y-1">
                <p className="font-semibold text-slate-900">{COMPANY_INFO.address}</p>
                <p>
                  Hours: {COMPANY_INFO.hours} · WhatsApp: {COMPANY_INFO.whatsappNumber}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <AppointmentBookingForm />
          </div>
        </div>
      </section>
    </div>
  );
}
