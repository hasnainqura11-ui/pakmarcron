import { Sun, ThermometerSnowflake, Zap } from 'lucide-react';
import { SolarCalculatorSuite } from '../components/SolarCalculatorSuite';
import { useFirebase } from '../context/FirebaseContext';

const NOTE_ICONS = [Sun, ThermometerSnowflake, Zap];

export function CalculatorsPage() {
  const { siteContent } = useFirebase();
  const extras = siteContent.pageExtras;

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header */}
      <section className="bg-[#061830] text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#F0AC00] tracking-wide mb-2">
            {extras.calculatorsPageKicker}
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
            {siteContent.calculatorsPageTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            {siteContent.calculatorsPageSubtext}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <SolarCalculatorSuite />

        {/* Skardu Engineering Notes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {extras.calculatorNotes.map((note, idx) => {
            const Icon = NOTE_ICONS[idx % NOTE_ICONS.length];
            return (
              <div key={note.id} className="rounded-2xl bg-white border border-slate-200 p-5">
                <Icon className={`w-5 h-5 ${idx === 0 ? 'text-[#F0AC00]' : 'text-[#0057A8]'}`} />
                <h2 className="text-base font-display font-bold text-slate-900 mt-3">
                  {note.title}
                </h2>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{note.detail}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
