import { Clock, MapPin, MessageCircle, ShieldCheck, UserCheck } from 'lucide-react';
import { AppointmentBookingForm } from '../components/AppointmentBookingForm';
import { BRAND_ASSETS, COMPANY_INFO } from '../data/companyData';

export function BookingPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header */}
      <section className="bg-[#061830] text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#F0AC00] tracking-wide mb-2">
            Site Survey, Maintenance & Equipment Orders
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
            Book Your Skardu Solar Engineering Appointment
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Schedule an on-roof technical inspection with Engineer {COMPANY_INFO.leadEngineer.name}{' '}
            or finalize your equipment pickup from our College Road office.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <AppointmentBookingForm />
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
            <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
              <img
                src={BRAND_ASSETS.images.skarduVilla}
                alt="Pak Macron Skardu Solar Engineering Office"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 space-y-4">
              <h2 className="text-base font-display font-bold text-slate-900">
                {COMPANY_INFO.name}
              </h2>

              <div className="space-y-3 text-xs text-slate-600">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#0057A8] shrink-0 mt-0.5" />
                  <span>{COMPANY_INFO.address}</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#0057A8] shrink-0 mt-0.5" />
                  <span>Office Hours: {COMPANY_INFO.hours}</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <UserCheck className="w-4 h-4 text-[#0057A8] shrink-0 mt-0.5" />
                  <span>
                    {COMPANY_INFO.leadEngineer.name} ({COMPANY_INFO.leadEngineer.role},{' '}
                    {COMPANY_INFO.leadEngineer.experience})
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#0057A8] shrink-0 mt-0.5" />
                  <span>Serving Skardu & Gilgit-Baltistan since {COMPANY_INFO.foundedYear}</span>
                </p>
              </div>

              <a
                href={COMPANY_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp ({COMPANY_INFO.whatsappNumber})
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
