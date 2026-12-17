import { Suspense, lazy, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, MapPin, Menu, ShoppingBag, X } from 'lucide-react';
import { COMPANY_INFO } from '../data/companyData';
import { useOrderCart } from '../context/OrderCartContext';
import { useSupabase } from '../context/SupabaseContext';
import { useBookingModal } from '../context/BookingModalContext';
import { TransparentLogo } from './TransparentLogo';
import { soundEngine } from '../utils/soundEngine';

const AgentChatWidget = lazy(() =>
  import('./AgentChatWidget').then((m) => ({ default: m.AgentChatWidget }))
);
const QuickSurveyModal = lazy(() =>
  import('./QuickSurveyModal').then((m) => ({ default: m.QuickSurveyModal }))
);

export function SiteLayout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalItems } = useOrderCart();
  const { siteContent } = useSupabase();
  const { openBookingModal } = useBookingModal();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const navLinks = useMemo(() => {
    const ex = siteContent.pageExtras;
    return [
      { to: '/', label: ex?.navHomeLabel || 'Home' },
      { to: '/services', label: ex?.navServicesLabel || 'Services' },
      { to: '/equipment', label: ex?.navEquipmentLabel || 'Equipment' },
      { to: '/about', label: ex?.navAboutLabel || 'About Us' },
      { to: '/projects', label: ex?.navProjectsLabel || 'Projects' },
    ];
  }, [siteContent.pageExtras]);

  const whatsappHref = `https://wa.me/${siteContent.whatsappDigits || COMPANY_INFO.whatsappDigits}`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Navigation Bar */}
      <header
        className={
          isHome
            ? 'absolute top-0 left-0 right-0 z-40 px-4 sm:px-8 pt-6 sm:pt-8'
            : 'sticky top-0 z-40 bg-[#061830] border-b border-white/10 px-4 sm:px-8'
        }
      >
        <div className="max-w-[1340px] mx-auto h-[68px] flex items-center justify-between gap-6 px-3 sm:px-6">
          <Link
            to="/"
            onClick={() => {
              soundEngine.playKeyClick(0);
              setMobileMenuOpen(false);
            }}
            className="flex items-center shrink-0 whitespace-nowrap"
            aria-label={`${siteContent.companyName} Home`}
          >
            <TransparentLogo className="h-10 sm:h-11 w-auto" variant="onDark" />
          </Link>

          <nav className="hidden md:flex items-center gap-1 rounded-full bg-white/12 backdrop-blur-md border border-white/20 p-1.5 text-xs font-medium text-white/90">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => soundEngine.playKeyClick(1)}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 px-4 py-1.5 rounded-full transition-colors ${
                    isActive
                      ? 'bg-white text-[#061830] font-semibold shadow-xs'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openBookingModal();
              }}
              className="hidden sm:inline-flex items-center gap-2 pl-4 pr-1.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 hover:bg-white/25 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {siteContent.bookingButtonLabel || 'Booking'}
                {totalItems > 0 && (
                  <span className="ml-1.5 inline-flex items-center gap-0.5 font-mono text-[#F0AC00]">
                    <ShoppingBag className="w-3 h-3" />
                    {totalItems}
                  </span>
                )}
              </span>
              <span className="w-7 h-7 rounded-full bg-[#F0AC00] text-[#061830] flex items-center justify-center">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playToggleClick(!mobileMenuOpen);
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-full bg-white/15 border border-white/25 text-white hover:bg-white/25"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 rounded-2xl bg-[#061830] border border-white/15 p-4 space-y-1.5 shadow-2xl">
            {navLinks.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => {
                    soundEngine.playKeyClick(2);
                    setMobileMenuOpen(false);
                  }}
                  className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    active ? 'bg-white text-[#061830] font-semibold' : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openBookingModal();
              }}
              className="w-full text-center px-4 py-2.5 rounded-xl bg-[#F0AC00] text-[#061830] text-sm font-bold mt-2"
            >
              {siteContent.bookingButtonLabel || 'Book Survey'}{' '}
              {totalItems > 0 ? `(${totalItems} Items)` : ''}
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Clean White Editorial Footer (Strictly Public Links Only) */}
      <footer className="bg-white text-slate-600 border-t border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <TransparentLogo className="h-11 w-auto" variant="onLight" />
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm">
              {siteContent.footerDescription}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="text-xs font-semibold text-[#0057A8] hover:text-[#D99500] transition-colors cursor-pointer"
              >
                Schedule Site Survey →
              </button>
              <a
                href={siteContent.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-[#0057A8] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#F0AC00]" />
                Google Maps Reviews ({siteContent.googleMapsRating}★)
              </a>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-slate-900">Company</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link to="/about" className="hover:text-[#0057A8] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#0057A8] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#0057A8] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-[#0057A8] transition-colors">
                  Projects
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[#0057A8] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-slate-900">Packages</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link to="/services" className="hover:text-[#0057A8] transition-colors">
                  Residential PV
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#0057A8] transition-colors">
                  Commercial Lodge
                </Link>
              </li>
              <li>
                <Link to="/equipment" className="hover:text-[#0057A8] transition-colors">
                  Equipment Supply
                </Link>
              </li>
              <li>
                <Link to="/calculators" className="hover:text-[#0057A8] transition-colors">
                  Solar Calculator
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-slate-900">Keep in Touch</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0057A8] font-mono font-semibold text-slate-700"
                >
                  WhatsApp: {siteContent.whatsappNumber}
                </a>
              </li>
              <li>
                <span className="font-semibold text-slate-700">Islamabad:</span>{' '}
                {siteContent.pageExtras.islamabadAddress || COMPANY_INFO.islamabadAddress}
              </li>
              <li>
                <span className="font-semibold text-slate-700">Skardu:</span>{' '}
                {siteContent.pageExtras.skarduAddress || COMPANY_INFO.skarduAddress}
              </li>
              <li>Hours: {siteContent.hours}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
            <p>{siteContent.footerCopyright}</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/about" className="hover:text-[#0057A8] transition-colors">
                About Us
              </Link>
              <Link to="/contact" className="hover:text-[#0057A8] transition-colors">
                Contact Us
              </Link>
              <Link to="/privacy-policy" className="hover:text-[#0057A8] transition-colors">
                Privacy Policy
              </Link>
              <span className="hidden md:inline text-slate-300">|</span>
              <span className="text-slate-400">{siteContent.footerSubtext}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating AI Support Agent Notification ("Talk to our Agent") */}
      <Suspense fallback={null}>
        <AgentChatWidget />
        <QuickSurveyModal />
      </Suspense>
    </div>
  );
}
