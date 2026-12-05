import { Sun, ThermometerSnowflake, Zap } from 'lucide-react';
import { SolarCalculatorSuite } from '../components/SolarCalculatorSuite';

export function CalculatorsPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header */}
      <section className="bg-[#061830] text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#F0AC00] tracking-wide mb-2">
            Sound-Enabled Interactive Solar Engineering Lab
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
            Load Sizing, Bill Offset & Battery Autonomy Calculators
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Every key press and slider adjustment provides crisp acoustic feedback while computing
            high-altitude photovoltaic performance tailored for Skardu’s elevation and seasonal sun
            hours.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <SolarCalculatorSuite />

        {/* Skardu Engineering Notes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <Sun className="w-5 h-5 text-[#F0AC00]" />
            <h2 className="text-base font-display font-bold text-slate-900 mt-3">
              2,228m Elevation UV Advantage
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Skardu’s thinner mountain atmosphere delivers stronger direct normal irradiance than
              lowland cities, yielding up to 5.8 peak sun hours on clear summer days.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <ThermometerSnowflake className="w-5 h-5 text-[#0057A8]" />
            <h2 className="text-base font-display font-bold text-slate-900 mt-3">
              Cool Ambient Cell Efficiency
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Solar panels lose voltage at 45°C+ plains temperatures. Baltistan’s crisp air keeps
              silicon cell temperatures lower, preserving peak wattage output and snow albedo boost.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <Zap className="w-5 h-5 text-[#0057A8]" />
            <h2 className="text-base font-display font-bold text-slate-900 mt-3">
              Winter Heating Load Margin
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Switch the calculator to Winter (4.2h Sun) mode before ordering if you plan to run
              electric blowers, geysers, or heat pumps during December–February.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
