/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider } from './context/FirebaseContext';
import { OrderCartProvider } from './context/OrderCartContext';
import { BookingModalProvider } from './context/BookingModalContext';
import { SiteLayout } from './components/SiteLayout';
import { BookingModal } from './components/BookingModal';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { EquipmentPage } from './pages/EquipmentPage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { BookingPage } from './pages/BookingPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { AdminPortalPage } from './pages/AdminPortalPage';

const CANONICAL_ORIGIN = 'https://pakmacron.com';

const ROUTE_SEO: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Pak Macron Engineering Services Pvt. Ltd. | Solar & Electrical Engineering Pakistan',
    description:
      'Pak Macron Engineering Services Pvt. Ltd. — 8+ years experience and 3.5+ MW completed across Pakistan. On-grid, off-grid, and hybrid solar systems, Islamabad & Skardu offices.',
  },
  '/services': {
    title: 'Solar & Electrical Engineering Services | Pak Macron Engineering Services Pvt. Ltd.',
    description:
      'Turnkey On-Grid, Off-Grid, and Hybrid Solar PV, solar pumping systems, fire alarms, and term electrical maintenance across Pakistan.',
  },
  '/projects': {
    title: '3.5+ MW Completed Solar Projects | Pak Macron Engineering Services Pvt. Ltd.',
    description:
      'Explore 3.5+ Megawatts of completed solar and electrical installations across HBL Microfinance Bank, PAF Base Qadri, JS HQ, Embassy of Korea, and hospitals.',
  },
  '/equipment': {
    title: 'Solar Panels, Inverters & Storage Equipment | Pak Macron Engineering Services Pvt. Ltd.',
    description:
      'Tier-1 N-Type monocrystalline panels, hybrid & on-grid inverters, lithium storage, and protection hardware with engineering support.',
  },
  '/calculators': {
    title: 'Solar Sizing & Battery Backup Calculators | Pak Macron Engineering Services Pvt. Ltd.',
    description:
      'Calculate solar PV capacity, monthly bill offset, and battery autonomy hours with Pak Macron engineering sizing tools.',
  },
  '/book': {
    title: 'Book Solar Survey & Engineering Consultation | Pak Macron Engineering Services Pvt. Ltd.',
    description:
      'Schedule a technical site survey or engineering consultation with our Islamabad or Skardu offices.',
  },
  '/about': {
    title: 'About Us | Pak Macron Engineering Services Pvt. Ltd.',
    description:
      'Learn about Pak Macron Engineering Services Pvt. Ltd. — founded in 2018 with 8+ years experience, 3.5+ MW completed nationwide, and offices in Islamabad & Skardu.',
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

function ScrollAndSeoUpdater() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

    const normalizedPath = pathname === '/booking' ? '/book' : pathname;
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
    ensureMeta('property', 'og:title', seo.title);
    ensureMeta('property', 'og:description', seo.description);
    ensureMeta('property', 'og:url', canonicalUrl);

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
      <Routes>
        <Route path="/admin" element={<AdminPortalPage />} />
        <Route path="/admin/*" element={<AdminPortalPage />} />
      </Routes>
    );
  }

  return (
    <SiteLayout>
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
      <BookingModal />
    </SiteLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <OrderCartProvider>
          <BookingModalProvider>
            <BrowserRouter>
              <ScrollAndSeoUpdater />
              <AppRoutes />
            </BrowserRouter>
          </BookingModalProvider>
        </OrderCartProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
