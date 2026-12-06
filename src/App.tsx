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
import { AdminPortalPage } from './pages/AdminPortalPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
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
              <ScrollToTop />
              <AppRoutes />
            </BrowserRouter>
          </BookingModalProvider>
        </OrderCartProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
