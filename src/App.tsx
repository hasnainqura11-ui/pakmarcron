/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SupabaseProvider } from './context/SupabaseContext';
import { OrderCartProvider } from './context/OrderCartContext';
import { BookingModalProvider } from './context/BookingModalContext';
import { SiteLayout } from './components/SiteLayout';

const BookingModal = lazy(() =>
  import('./components/BookingModal').then((m) => ({ default: m.BookingModal }))
);
const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const EquipmentPage = lazy(() =>
  import('./pages/EquipmentPage').then((m) => ({ default: m.EquipmentPage }))
);
const CalculatorsPage = lazy(() =>
  import('./pages/CalculatorsPage').then((m) => ({ default: m.CalculatorsPage }))
);
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const BookingPage = lazy(() =>
  import('./pages/BookingPage').then((m) => ({ default: m.BookingPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const AdminPortalPage = lazy(() =>
  import('./pages/AdminPortalPage').then((m) => ({ default: m.AdminPortalPage }))
);

const CANONICAL_ORIGIN = 'https://pakmacron.com';
const SITE_NAME = 'Pak Macron Engineering Services Pvt. Ltd.';

const ROUTE_SEO: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Pak Macron Engineering Services Pvt. Ltd. | Solar Pakistan',
    description:
      'Pak Macron Engineering Services Pvt. Ltd. — 8+ years experience & 3.5+ MW completed across Pakistan. On-grid, off-grid & hybrid solar in Islamabad & Skardu.',
  },
  '/services': {
    title: 'Solar & Electrical Engineering Services | Pak Macron Pakistan',
    description:
      'Turnkey On-Grid, Off-Grid, and Hybrid Solar PV, solar pumping systems, fire alarms, and term electrical maintenance across Pakistan.',
  },
  '/projects': {
    title: '3.5+ MW Completed Solar Projects | Pak Macron Engineering',
    description:
      'Explore 3.5+ Megawatts of completed solar installations across HBL Microfinance Bank, PAF Base Qadri, JS HQ, Embassy of Korea, and hospitals.',
  },
  '/equipment': {
    title: 'Solar Panels, Inverters & Storage Equipment | Pak Macron',
    description:
      'Tier-1 N-Type monocrystalline panels, hybrid & on-grid inverters, lithium storage, and protection hardware with engineering support.',
  },
  '/calculators': {
    title: 'Solar Sizing & Battery Backup Calculators | Pak Macron',
    description:
      'Calculate solar PV capacity, monthly bill offset, and battery autonomy hours accurately with Pak Macron engineering sizing tools.',
  },
  '/book': {
    title: 'Book Solar Survey & Engineering Consultation | Pak Macron',
    description:
      'Schedule a technical site survey or solar engineering consultation with our Islamabad (Naval Anchorage) or Skardu offices.',
  },
  '/about': {
    title: 'About Us | Pak Macron Engineering Services Pvt. Ltd.',
    description:
      'Founded in 2018 with 8+ years experience and 3.5+ MW completed nationwide, Pak Macron serves residential, commercial, and institutional clients.',
  },
  '/contact': {
    title: 'Contact Us | Pak Macron Engineering Services Pvt. Ltd.',
    description:
      'Contact Pak Macron Engineering offices in Naval Anchorage Islamabad and College Road Skardu via inquiry form, phone, or WhatsApp (+92 342 2900942).',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Pak Macron Engineering Services Pvt. Ltd.',
    description:
      'Privacy Policy explaining how Pak Macron Engineering Services Pvt. Ltd. collects, secures, and uses client contact and project information.',
  },
  '/admin': {
    title: 'Admin Workspace | Pak Macron Engineering Services Pvt. Ltd.',
    description: 'Pak Macron Engineering Services internal content and bookings workspace.',
  },
};

function RouteLoadingFallback({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`min-h-[60vh] flex items-center justify-center px-6 ${
        dark ? 'bg-[#061830] text-white/80' : 'bg-white text-slate-500'
      }`}
    >
      <div className="flex items-center gap-3 text-xs font-medium">
        <span className="w-2.5 h-2.5 rounded-full bg-[#F0AC00] animate-pulse" />
        <span>Loading page…</span>
      </div>
    </div>
  );
}

function ScrollAndSeoUpdater() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

    const normalizedPath =
      pathname === '/booking'
        ? '/book'
        : pathname === '/privacy'
          ? '/privacy-policy'
          : pathname;
    const isAdmin = normalizedPath.startsWith('/admin');
    const canonicalPath = normalizedPath === '/' ? '/' : normalizedPath.replace(/\/+$/, '');
    const canonicalUrl = `${CANONICAL_ORIGIN}${canonicalPath}`;
    const seo = ROUTE_SEO[isAdmin ? '/admin' : canonicalPath] || ROUTE_SEO['/'];

    document.title = seo.title;

    const ensureMeta = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    ensureMeta('name', 'description', seo.description);
    ensureMeta(
      'name',
      'robots',
      isAdmin
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    ensureMeta('property', 'og:site_name', SITE_NAME);
    ensureMeta('property', 'og:title', seo.title);
    ensureMeta('property', 'og:description', seo.description);
    ensureMeta('property', 'og:url', canonicalUrl);
    ensureMeta('name', 'twitter:title', seo.title);
    ensureMeta('name', 'twitter:description', seo.description);

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);
  }, [pathname]);

  return null;
}

function AppRoutes() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Suspense fallback={<RouteLoadingFallback dark />}>
        <Routes>
          <Route path="/admin" element={<AdminPortalPage />} />
          <Route path="/admin/*" element={<AdminPortalPage />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <SiteLayout>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/equipment" element={<EquipmentPage />} />
          <Route path="/calculators" element={<CalculatorsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/book" element={<BookingPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Suspense>
      <Suspense fallback={null}>
        <BookingModal />
      </Suspense>
    </SiteLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SupabaseProvider>
        <OrderCartProvider>
          <BookingModalProvider>
            <BrowserRouter>
              <ScrollAndSeoUpdater />
              <AppRoutes />
            </BrowserRouter>
          </BookingModalProvider>
        </OrderCartProvider>
      </SupabaseProvider>
    </ErrorBoundary>
  );
}
