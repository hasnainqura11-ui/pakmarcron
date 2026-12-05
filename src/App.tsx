/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { OrderCartProvider } from './context/OrderCartContext';
import { SiteLayout } from './components/SiteLayout';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { EquipmentPage } from './pages/EquipmentPage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { BookingPage } from './pages/BookingPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <OrderCartProvider>
      <BrowserRouter>
        <ScrollToTop />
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
        </SiteLayout>
      </BrowserRouter>
    </OrderCartProvider>
  );
}
