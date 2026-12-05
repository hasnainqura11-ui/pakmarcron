import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, ShoppingBag, X } from 'lucide-react';
import { COMPANY_INFO } from '../data/companyData';
import { useOrderCart } from '../context/OrderCartContext';
import { TransparentLogo } from './TransparentLogo';
import { WhatsAppChatBot } from './WhatsAppChatBot';
import { soundEngine } from '../utils/soundEngine';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/equipment', label: 'Equipment' },
  { to: '/calculators', label: 'Calculators' },
  { to: '/projects', label: 'Projects' },
];

export function SiteLayout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalItems } = useOrderCart();
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Navigation Bar: Overlaid cleanly on Home Hero or crisp dark architectural bar on sub-pages */}
      <header
        className={
          isHome
            ? 'absolute top-0 left-0 right-0 z-40 px-4 sm:px-8 pt-6 sm:pt-8'
            : 'sticky top-0 z-40 bg-[#061830] border-b border-white/10 px-4 sm:px-8'
        }
      >
        <div className="max-w-[1340px] mx-auto h-[68px] flex items-center justify-between gap-6 px-3 sm:px-6">
          {/* Zone 1: Clean single-element Transparent Brand Logo */}
          <Link
            to="/"
            onClick={() => {
              soundEngine.playKeyClick(0);
              setMobileMenuOpen(false);
            }}
            className="flex items-center shrink-0 whitespace-nowrap"
            aria-label="Pak Macron Engineering Home"
          >
            <TransparentLogo className="h-10 sm:h-11 w-auto" variant="onDark" />
          </Link>

          {/* Zone 2: Centered 5 single-line nav links inside subtle frosted capsule */}
          <nav className="hidden md:flex items-center gap-1 rounded-full bg-white/12 backdrop-blur-md border border-white/20 p-1.5 text-xs font-medium text-white/90">
            {NAV_LINKS.map((link) => (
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

          {/* Zone 3: 1 Primary CTA Action ("Booking ↗" style button) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/book"
              onClick={() => {
                soundEngine.playKeyClick(5);
                setMobileMenuOpen(false);
              }}
              className="hidden sm:inline-flex items-center gap-2 pl-4 pr-1.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 hover:bg-white/25 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                Booking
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
            </Link>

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
            {NAV_LINKS.map((link) => {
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
            <Link
              to="/book"
              onClick={() => {
                soundEngine.playKeyClick(5);
                setMobileMenuOpen(false);
              }}
              className="block text-center px-4 py-2.5 rounded-xl bg-[#F0AC00] text-[#061830] text-sm font-bold mt-2"
            >
              Book Survey {totalItems > 0 ? `(${totalItems} Items)` : ''}
            </Link>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Clean White Editorial Footer matching Reference Inspiration */}
      <footer className="bg-white text-slate-600 border-t border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Left Company Intro */}
          <div className="md:col-span-5 space-y-4">
            <TransparentLogo className="h-11 w-auto" variant="onLight" />
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm">
              {COMPANY_INFO.name} is Skardu’s trusted solar energy and engineering firm since{' '}
              {COMPANY_INFO.foundedYear}, delivering residential, commercial, and industrial PV
              systems across Gilgit-Baltistan.
            </p>
            <Link
              to="/book"
              onClick={() => soundEngine.playKeyClick(3)}
              className="inline-block text-xs font-semibold text-[#0057A8] hover:text-[#F0AC00] transition-colors"
            >
              Go to Details
            </Link>
          </div>

          {/* Right 3 Clean Link Columns */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-slate-900">About</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link to="/services" className="hover:text-[#0057A8] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-[#0057A8] transition-colors">
                  Experience
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-[#0057A8] transition-colors">
                  Direction (Skardu)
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
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0057A8] font-mono font-semibold text-slate-700"
                >
                  WhatsApp: {COMPANY_INFO.whatsappNumber}
                </a>
              </li>
              <li>{COMPANY_INFO.address}</li>
              <li>Hours: {COMPANY_INFO.hours}</li>
              <li>Lead: {COMPANY_INFO.leadEngineer.name}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <p>
              Copyright © {COMPANY_INFO.name} {new Date().getFullYear()}
            </p>
            <p>Clean Mountain Solar Power for Gilgit-Baltistan.</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Icon + Interactive Chat Bot */}
      <WhatsAppChatBot />
    </div>
  );
}
