import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, Clock, Cloud, MapPin, MessageCircle, Trash2 } from 'lucide-react';
import { SKARDU_AREAS } from '../data/companyData';
import { useOrderCart } from '../context/OrderCartContext';
import { useFirebase } from '../context/FirebaseContext';
import { soundEngine } from '../utils/soundEngine';

const SERVICE_TYPES = [
  'Residential Solar PV Installation',
  'Commercial / Hotel Microgrid',
  'Industrial / Cold Storage Solar',
  'Equipment Purchase Order',
  'Maintenance & Fault Inspection',
] as const;

const TIME_SLOTS = [
  '09:30 AM',
  '11:00 AM',
  '12:30 PM',
  '02:30 PM',
  '04:00 PM',
];

interface AppointmentBookingFormProps {
  preselectedDate?: string;
  preselectedService?: string;
  inModal?: boolean;
}

export function AppointmentBookingForm({
  preselectedDate,
  preselectedService,
  inModal = false,
}: AppointmentBookingFormProps) {
  const { items, totalPkr, removeItem, clearCart, calculatedSpec, setCalculatedSpec } =
    useOrderCart();
  const { user, siteContent, saveBooking } = useFirebase();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState<string>(
    preselectedService || (items.length > 0 ? 'Equipment Purchase Order' : SERVICE_TYPES[0])
  );
  const [area, setArea] = useState(SKARDU_AREAS[0]);
  const [preferredDate, setPreferredDate] = useState(() => {
    if (preselectedDate && /^\d{4}-\d{2}-\d{2}$/.test(preselectedDate)) {
      return preselectedDate;
    }
    try {
      const params = new URLSearchParams(window.location.search);
      const qDate = params.get('date');
      if (qDate && /^\d{4}-\d{2}-\d{2}$/.test(qDate)) {
        return qDate;
      }
    } catch {
      // ignore
    }
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [savedToCloud, setSavedToCloud] = useState(false);
  const [savingCloud, setSavingCloud] = useState(false);

  useEffect(() => {
    if (preselectedDate && /^\d{4}-\d{2}-\d{2}$/.test(preselectedDate)) {
      setPreferredDate(preselectedDate);
    }
  }, [preselectedDate]);

  useEffect(() => {
    if (preselectedService) {
      setServiceType(preselectedService);
    }
  }, [preselectedService]);

  const buildWhatsAppBookingUrl = (refId?: string) => {
    const cartSummary =
      items.length > 0
        ? `\nEquipment Order (${totalPkr.toLocaleString()} PKR):\n` +
          items.map((i) => `• ${i.product.name} x${i.quantity}`).join('\n')
        : '';

    const calcSummary = calculatedSpec
      ? `\nCalculator Spec: ${calculatedSpec.recommendedKw} kW (${calculatedSpec.panelCount} panels, ${calculatedSpec.batteryKwh} kWh battery)`
      : '';

    const text = encodeURIComponent(
      `${refId ? `Booking Ref: ${refId}\n` : 'Pak Macron Solar Booking Inquiry\n'}Name: ${fullName.trim() || 'Not entered'}\nPhone: ${phone.trim() || 'Not entered'}\nService: ${serviceType}\nLocation: ${area}, Skardu\nDate & Time: ${preferredDate} at ${timeSlot}${calcSummary}${cartSummary}\nNotes: ${notes.trim() || 'None'}`
    );
    return `https://wa.me/${siteContent.whatsappDigits}?text=${text}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (fullName.trim().length < 2) {
      soundEngine.playToggleClick(false);
      setErrorMsg('Please enter your full name.');
      return;
    }

    const cleanedPhone = phone.replace(/[\s-]/g, '');
    if (cleanedPhone.length < 10) {
      soundEngine.playToggleClick(false);
      setErrorMsg('Please enter a valid phone or WhatsApp number (e.g. 0342 2900942).');
      return;
    }

    const refId = `PM-SKD-${Math.floor(1000 + Math.random() * 9000)}`;
    setSavingCloud(true);

    try {
      const itemsSummary = items
        .map((i) => `${i.product.name} x${i.quantity}`)
        .join(', ');
      const specSummary = calculatedSpec
        ? `${calculatedSpec.recommendedKw} kW (${calculatedSpec.panelCount} panels, ${calculatedSpec.batteryKwh} kWh)`
        : '';

      await saveBooking({
        refCode: refId,
        fullName: fullName.trim(),
        phone: phone.trim(),
        serviceType,
        area,
        preferredDate,
        timeSlot,
        notes,
        estimatedTotalPkr: totalPkr,
        itemsCount: items.reduce((s, i) => s + i.quantity, 0),
        itemsSummary,
        specSummary,
      });

      soundEngine.playSuccessChime();
      setConfirmedRef(refId);
      setSavedToCloud(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setSavingCloud(false);
    }
  };

  if (confirmedRef) {
    return (
      <div className="rounded-2xl bg-white/95 border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-emerald-700">
                Booking Sent Directly to Admin Panel
              </p>
              {savedToCloud && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0057A8]">
                  <Cloud className="w-3.5 h-3.5" />
                  Saved in Firebase Cloud
                </span>
              )}
            </div>
            <h3 className="text-2xl font-display font-bold text-slate-900 mt-1">
              Reference {confirmedRef}
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Thank you, <span className="font-semibold text-slate-900">{fullName}</span>. Our
              engineering desk led by{' '}
              <span className="font-semibold">{siteContent.leadEngineerName}</span> reviews Skardu
              site surveys daily between {siteContent.hours}.
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm">
              <div>
                <span className="text-xs text-slate-500 block">Service Category</span>
                <span className="font-semibold text-slate-900">{serviceType}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Skardu Area</span>
                <span className="font-semibold text-slate-900">{area}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Requested Schedule</span>
                <span className="font-mono font-semibold text-[#0057A8]">
                  {preferredDate} · {timeSlot}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Contact Number</span>
                <span className="font-mono font-semibold text-slate-900">{phone}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppBookingUrl(confirmedRef)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundEngine.playKeyClick(6)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-sm font-bold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                Send Booking on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playToggleClick(false);
                  setConfirmedRef(null);
                  setSavedToCloud(false);
                  clearCart();
                }}
                className="px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Book Another Request
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className={`rounded-2xl ${
        inModal ? 'bg-transparent p-3 sm:p-5' : 'bg-white border border-slate-200 p-6 sm:p-8 shadow-sm'
      } space-y-5`}
    >
      <div className="border-b border-slate-200/90 pb-4 pr-10 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-display font-bold text-slate-900">
            Schedule Site Survey or Equipment Order
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Direct engineering booking · {siteContent.address}
          </p>
        </div>
        <span className="text-xs font-mono text-[#0057A8] font-semibold">
          {user ? `Cloud Sync: ${user.email}` : `Hours: ${siteContent.hours}`}
        </span>
      </div>

      {/* Attached Calculator Specs or Order Cart if present */}
      {(calculatedSpec || items.length > 0) && (
        <div className="rounded-xl bg-slate-50/90 border border-slate-200 p-4 space-y-3">
          {calculatedSpec && (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0057A8]">
                  Attached Calculator Configuration
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {calculatedSpec.recommendedKw} kW Array · {calculatedSpec.panelCount} Panels ·{' '}
                  {calculatedSpec.batteryKwh} kWh Storage
                </p>
                <p className="text-xs text-slate-500">{calculatedSpec.sourceLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setCalculatedSpec(null)}
                className="text-xs text-slate-500 hover:text-red-600 underline"
              >
                Clear
              </button>
            </div>
          )}

          {items.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Selected Equipment Items ({items.length})</span>
                <span className="font-mono text-[#0057A8]">
                  Est. PKR {totalPkr.toLocaleString()}
                </span>
              </div>
              {items.map((entry) => (
                <div
                  key={entry.product.id}
                  className="flex items-center justify-between text-xs text-slate-600 bg-white rounded-lg px-3 py-2 border border-slate-200"
                >
                  <span className="truncate pr-2">
                    {entry.product.name} × {entry.quantity}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      PKR {(entry.product.pricePkr * entry.quantity).toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(entry.product.id)}
                      aria-label={`Remove ${entry.product.name}`}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Service Type Selection */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-2">
          Select Service or Order Type
        </label>
        <div className="flex flex-wrap gap-2">
          {SERVICE_TYPES.map((type, idx) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                soundEngine.playKeyClick(idx);
                setServiceType(type);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                serviceType === type
                  ? 'bg-[#0057A8] border-[#0057A8] text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="booking-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Full Name
          </label>
          <input
            id="booking-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Muhammad Ali"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0057A8]"
            required
          />
        </div>
        <div>
          <label htmlFor="booking-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Phone / WhatsApp Number
          </label>
          <input
            id="booking-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 0342 2900942"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0057A8]"
            required
          />
        </div>
      </div>

      {/* Location, Date & Time Slot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="booking-area" className="block text-xs font-semibold text-slate-700 mb-1.5">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#0057A8]" />
              Skardu / Baltistan Locality
            </span>
          </label>
          <select
            id="booking-area"
            value={area}
            onChange={(e) => {
              soundEngine.playKeyClick(2);
              setArea(e.target.value);
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:border-[#0057A8]"
          >
            {SKARDU_AREAS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="booking-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#0057A8]" />
              Preferred Date
            </span>
          </label>
          <input
            id="booking-date"
            type="date"
            value={preferredDate}
            onChange={(e) => {
              soundEngine.playKeyClick(4);
              setPreferredDate(e.target.value);
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0057A8]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-2">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#0057A8]" />
            Preferred Office / Engineer Visit Slot ({siteContent.hours})
          </span>
        </label>
        <div className="flex flex-wrap gap-2">
          {TIME_SLOTS.map((slot, idx) => (
            <button
              key={slot}
              type="button"
              onClick={() => {
                soundEngine.playKeyClick(idx + 3);
                setTimeSlot(slot);
              }}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-medium border transition-colors ${
                timeSlot === slot
                  ? 'bg-[#F0AC00] border-[#F0AC00] text-[#061830] font-bold'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="booking-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Roof Details, Appliances, or Equipment Notes
        </label>
        <textarea
          id="booking-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Tell us about your roof type (tin / RCC slab), monthly electricity bill, or equipment quantities..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0057A8]"
        />
      </div>

      {errorMsg && (
        <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={savingCloud}
          className="px-6 py-3 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          {savingCloud ? 'Saving Booking...' : 'Submit Booking to Admin'}
        </button>

        <a
          href={buildWhatsAppBookingUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => soundEngine.playKeyClick(8)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-sm font-bold transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4" />
          Share Form on WhatsApp
        </a>
      </div>
    </form>
  );
}
