import { useMemo, useState } from 'react';
import {
  BatteryCharging,
  Calculator,
  Check,
  Cloud,
  Delete,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { APPLIANCES } from '../data/companyData';
import { useOrderCart } from '../context/OrderCartContext';
import { useFirebase } from '../context/FirebaseContext';
import { useBookingModal } from '../context/BookingModalContext';
import { soundEngine } from '../utils/soundEngine';

type CalcTab = 'load' | 'bill' | 'backup';

const PRESET_BUNDLES: Array<{
  label: string;
  quantities: Record<string, number>;
}> = [
  {
    label: '5 kW Home',
    quantities: { led: 10, fan: 4, wifi: 1, tv: 1, fridge: 1, freezer: 0, washer: 1, pump: 1, ac: 0, heater: 0 },
  },
  {
    label: '10 kW Villa',
    quantities: { led: 18, fan: 7, wifi: 2, tv: 2, fridge: 1, freezer: 1, washer: 1, pump: 1, ac: 1, heater: 1 },
  },
  {
    label: '20 kW Lodge',
    quantities: { led: 35, fan: 12, wifi: 3, tv: 6, fridge: 2, freezer: 2, washer: 2, pump: 2, ac: 3, heater: 2 },
  },
];

interface SolarCalculatorSuiteProps {
  compact?: boolean;
}

export function SolarCalculatorSuite({ compact = false }: SolarCalculatorSuiteProps) {
  const { setCalculatedSpec } = useOrderCart();
  const { user, signInWithGoogle, saveQuote, siteContent } = useFirebase();
  const { openBookingModal } = useBookingModal();

  const [activeTab, setActiveTab] = useState<CalcTab>('load');
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [seasonMode, setSeasonMode] = useState<'summer' | 'winter'>('summer');
  const [savingQuote, setSavingQuote] = useState(false);
  const [quoteSaved, setQuoteSaved] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  // Tab 1: Appliance Load state
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    APPLIANCES.forEach((a) => {
      initial[a.id] = a.defaultQty;
    });
    return initial;
  });

  // Tab 2: Tactile Keypad Bill Estimator state
  const [billInputStr, setBillInputStr] = useState<string>('28000');
  const [tariffRate, setTariffRate] = useState<number>(48); // PKR per kWh average slab
  const [billCalculatedPulse, setBillCalculatedPulse] = useState<boolean>(false);

  // Tab 3: Battery Backup state
  const [outageHours, setOutageHours] = useState<number>(8);
  const [backupLoadKw, setBackupLoadKw] = useState<number>(2.5);
  const [batteryType, setBatteryType] = useState<'lifepo4' | 'tubular'>('lifepo4');

  const handleMuteToggle = () => {
    const nowMuted = soundEngine.toggleMute();
    setMuted(nowMuted);
  };

  // Load calculations
  const loadMetrics = useMemo(() => {
    let totalWatts = 0;
    APPLIANCES.forEach((app) => {
      const qty = quantities[app.id] || 0;
      totalWatts += app.watts * qty;
    });

    const diversityFactor = 0.78;
    const runningWatts = Math.round(totalWatts * diversityFactor);
    const peakSurgeWatts = Math.round(totalWatts * 1.15);

    // Skardu high-altitude irradiance: 5.8 PSH summer, 4.2 PSH winter
    const psh = seasonMode === 'summer' ? 5.8 : 4.2;
    const rawKw = Math.max(3, (runningWatts / 1000) * 1.25);

    // Snap to standard inverter ratings (3, 5, 8, 10, 15, 20, 30, 50 kW)
    const standardRatings = [3, 5, 8, 10, 15, 20, 30, 50];
    const recommendedKw = standardRatings.find((r) => r >= rawKw) || Math.ceil(rawKw / 10) * 10;

    const panelCount585W = Math.ceil((recommendedKw * 1000) / 585);
    const dailyKwhYield = Number((recommendedKw * psh * 0.84).toFixed(1));
    const recommendedBatteryKwh = recommendedKw <= 5 ? 5.12 : recommendedKw <= 10 ? 10.24 : 20.48;
    const estimatedBudgetPkr = recommendedKw * 135000 + recommendedBatteryKwh * 48000;

    return {
      totalWatts,
      runningWatts,
      peakSurgeWatts,
      recommendedKw,
      panelCount585W,
      dailyKwhYield,
      recommendedBatteryKwh,
      estimatedBudgetPkr,
    };
  }, [quantities, seasonMode]);

  // Bill & ROI calculations
  const billMetrics = useMemo(() => {
    const monthlyBill = Math.max(2000, parseInt(billInputStr || '0', 10) || 0);
    const monthlyUnits = Math.round(monthlyBill / tariffRate);
    const dailyUnits = monthlyUnits / 30;
    const psh = seasonMode === 'summer' ? 5.6 : 4.2;
    const requiredKw = Math.max(3, Number((dailyUnits / (psh * 0.82)).toFixed(1)));
    const standardRatings = [3, 5, 8, 10, 15, 20, 30, 50];
    const systemKw = standardRatings.find((r) => r >= requiredKw) || Math.ceil(requiredKw / 5) * 5;
    const estimatedCost = systemKw * 145000;
    const annualSavings = monthlyBill * 12 * 0.92;
    const paybackYears = Number((estimatedCost / Math.max(1, annualSavings)).toFixed(1));
    const twentyFiveYrSavings = Math.round(annualSavings * 25);

    return {
      monthlyBill,
      monthlyUnits,
      systemKw,
      panelCount: Math.ceil((systemKw * 1000) / 585),
      estimatedCost,
      annualSavings,
      paybackYears,
      twentyFiveYrSavings,
    };
  }, [billInputStr, tariffRate, seasonMode]);

  // Battery backup calculations
  const backupMetrics = useMemo(() => {
    const dod = batteryType === 'lifepo4' ? 0.9 : 0.5;
    const efficiency = 0.92;
    const requiredStorageKwh = Number(((backupLoadKw * outageHours) / (dod * efficiency)).toFixed(1));
    const moduleSizeKwh = batteryType === 'lifepo4' ? 5.12 : 2.76; // 5.12kWh LiFePO4 vs 230Ah 12V Tubular
    const moduleCount = Math.max(1, Math.ceil(requiredStorageKwh / moduleSizeKwh));
    const actualBankKwh = Number((moduleCount * moduleSizeKwh).toFixed(1));
    const estimatedBankCost =
      batteryType === 'lifepo4' ? moduleCount * 245000 : moduleCount * 64000;

    return {
      requiredStorageKwh,
      moduleCount,
      actualBankKwh,
      estimatedBankCost,
    };
  }, [outageHours, backupLoadKw, batteryType]);

  const updateApplianceQty = (id: string, delta: number, index: number) => {
    soundEngine.playKeyClick(delta > 0 ? index + 4 : index);
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(99, (prev[id] || 0) + delta)),
    }));
  };

  const applyPreset = (bundle: (typeof PRESET_BUNDLES)[number], idx: number) => {
    soundEngine.playSuccessChime();
    setQuantities(bundle.quantities);
    void idx;
  };

  const handleKeypadPress = (key: string) => {
    if (key === 'C') {
      soundEngine.playToggleClick(false);
      setBillInputStr('0');
      return;
    }
    if (key === 'DEL') {
      soundEngine.playKeyClick(1);
      setBillInputStr((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
      return;
    }
    if (key === 'CALC') {
      soundEngine.playSuccessChime();
      setBillCalculatedPulse(true);
      window.setTimeout(() => setBillCalculatedPulse(false), 600);
      return;
    }

    const pitch = key === '00' ? 10 : parseInt(key, 10) || 0;
    soundEngine.playKeyClick(pitch);
    setBillInputStr((prev) => {
      const next = prev === '0' ? (key === '00' ? '0' : key) : prev + key;
      return next.length > 7 ? prev : next;
    });
  };

  const activeRecommendedKw =
    activeTab === 'bill' ? billMetrics.systemKw : loadMetrics.recommendedKw;
  const activePanelCount =
    activeTab === 'bill' ? billMetrics.panelCount : loadMetrics.panelCount585W;
  const activeBatteryKwh =
    activeTab === 'backup' ? backupMetrics.actualBankKwh : loadMetrics.recommendedBatteryKwh;
  const activeBudgetPkr =
    activeTab === 'bill'
      ? billMetrics.estimatedCost
      : activeTab === 'backup'
        ? backupMetrics.estimatedBankCost
        : loadMetrics.estimatedBudgetPkr;

  const handleBookWithSpecs = () => {
    soundEngine.playSuccessChime();
    const specLabel =
      activeTab === 'bill'
        ? `Bill Offset (${billMetrics.monthlyBill.toLocaleString()} PKR/mo)`
        : activeTab === 'backup'
          ? `Battery Backup (${outageHours}h Autonomy)`
          : `Load Sizing (${loadMetrics.runningWatts.toLocaleString()} W Running)`;
    setCalculatedSpec({
      recommendedKw: activeRecommendedKw,
      connectedWatts: loadMetrics.runningWatts,
      panelCount: activePanelCount,
      batteryKwh: activeBatteryKwh,
      sourceLabel: specLabel,
    });
    openBookingModal({ serviceType: `${activeRecommendedKw} kW Hybrid Solar Installation` });
  };

  const handleSaveQuote = async () => {
    setQuoteError(null);
    setQuoteSaved(false);
    setSavingQuote(true);
    soundEngine.playKeyClick(7);

    try {
      let currentUser = user;
      if (!currentUser) {
        currentUser = await signInWithGoogle();
      }
      if (!currentUser) {
        setQuoteError('Sign in with Google to save this solar quote to your account.');
        return;
      }

      await saveQuote({
        title:
          activeTab === 'bill'
            ? `${activeRecommendedKw} kW Bill Offset (${billMetrics.monthlyBill.toLocaleString()} PKR/mo)`
            : activeTab === 'backup'
              ? `${activeBatteryKwh} kWh Backup Bank (${outageHours}h)`
              : `${activeRecommendedKw} kW Load Design (${loadMetrics.runningWatts.toLocaleString()} W)`,
        recommendedKw: activeRecommendedKw,
        connectedWatts:
          activeTab === 'backup' ? Math.round(backupLoadKw * 1000) : loadMetrics.runningWatts,
        panelCount: activePanelCount,
        batteryKwh: activeBatteryKwh,
        seasonMode,
        estimatedBudgetPkr: Math.round(activeBudgetPkr),
      });
      soundEngine.playSuccessChime();
      setQuoteSaved(true);
    } catch (err) {
      setQuoteError(err instanceof Error ? err.message : 'Unable to save quote right now.');
    } finally {
      setSavingQuote(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Assalam-o-Alaikum Pak Macron Engineering Skardu!\nI used your Solar Calculator:\n- System Size: ${activeRecommendedKw} kW\n- 585W Panels: ${activePanelCount} Nos\n- Battery Bank: ${activeBatteryKwh} kWh\n- Season Mode: ${seasonMode.toUpperCase()}\nPlease share an official quotation & survey slot.`
  );

  const visibleAppliances = compact ? APPLIANCES.slice(0, 8) : APPLIANCES;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      {/* Top Toolbar */}
      <div className="bg-[#061830] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F0AC00] text-[#061830] flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold tracking-tight text-white">
              Skardu Solar & Load Engineering Calculator
            </h3>
            <p className="text-xs text-slate-300">
              Interactive tactile keypad & appliance sizing calibrated for Baltistan altitude irradiance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Season Irradiance Selector */}
          <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => {
                soundEngine.playToggleClick(true);
                setSeasonMode('summer');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                seasonMode === 'summer'
                  ? 'bg-[#F0AC00] text-[#061830] font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Summer (5.8h Sun)
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playToggleClick(false);
                setSeasonMode('winter');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                seasonMode === 'winter'
                  ? 'bg-[#0057A8] text-white font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Winter (4.2h Sun)
            </button>
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={handleMuteToggle}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                <span>Sound Off</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#F0AC00]" />
                <span>Sound On</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeyClick(1);
              setActiveTab('load');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'load'
                ? 'bg-white text-[#0057A8] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Appliance Load
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeyClick(3);
              setActiveTab('bill');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'bill'
                ? 'bg-white text-[#0057A8] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            Bill Keypad & ROI
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeyClick(5);
              setActiveTab('backup');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'backup'
                ? 'bg-white text-[#0057A8] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BatteryCharging className="w-3.5 h-3.5" />
            Battery Backup
          </button>
        </div>

        {activeTab === 'load' && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-500 font-medium">Quick Presets:</span>
            {PRESET_BUNDLES.map((bundle, idx) => (
              <button
                key={bundle.label}
                type="button"
                onClick={() => applyPreset(bundle, idx)}
                className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:border-[#0057A8] hover:text-[#0057A8] transition-colors whitespace-nowrap"
              >
                {bundle.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Calculator Body */}
      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Column */}
        <div className="lg:col-span-7">
          {activeTab === 'load' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visibleAppliances.map((app, index) => {
                const qty = quantities[app.id] || 0;
                return (
                  <div
                    key={app.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                      qty > 0
                        ? 'border-[#0057A8]/35 bg-[#0057A8]/[0.03]'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-sm font-semibold text-slate-900 truncate">{app.name}</p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums">
                        {app.watts} W · {app.category}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Decrease ${app.name}`}
                        onClick={() => updateApplianceQty(app.id, -1, index)}
                        className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-700 transition-transform"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-mono font-semibold tabular-nums text-slate-900">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${app.name}`}
                        onClick={() => updateApplianceQty(app.id, 1, index)}
                        className="w-8 h-8 rounded-lg bg-[#0057A8] hover:bg-[#004487] active:scale-95 flex items-center justify-center text-white transition-transform"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'bill' && (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
              {/* Digital LCD Screen + Tariff Slider */}
              <div className="sm:col-span-6 flex flex-col justify-between gap-4">
                <div
                  className={`rounded-xl bg-[#061830] p-4 border transition-all ${
                    billCalculatedPulse
                      ? 'border-[#F0AC00] ring-2 ring-[#F0AC00]/35'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span>Monthly Electricity Bill</span>
                    <span className="font-mono text-[#F0AC00]">PKR</span>
                  </div>
                  <div className="text-3xl font-mono font-semibold tabular-nums text-white tracking-tight">
                    {parseInt(billInputStr || '0', 10).toLocaleString()}
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                    <span>Est. Monthly Usage</span>
                    <span className="font-mono tabular-nums text-[#F0AC00]">
                      {billMetrics.monthlyUnits} kWh
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-2">
                    <span>Electricity Tariff Rate</span>
                    <span className="font-mono tabular-nums text-[#0057A8] font-semibold">
                      PKR {tariffRate} / kWh
                    </span>
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={75}
                    step={1}
                    value={tariffRate}
                    onChange={(e) => {
                      soundEngine.playSliderTick();
                      setTariffRate(parseInt(e.target.value, 10));
                    }}
                    className="w-full accent-[#0057A8] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono">
                    <span>25 PKR</span>
                    <span>50 PKR</span>
                    <span>75 PKR</span>
                  </div>
                </div>
              </div>

              {/* Sound-Enabled Mechanical Keypad */}
              <div className="sm:col-span-6 rounded-xl bg-slate-100 p-3 border border-slate-200">
                <div className="grid grid-cols-3 gap-2">
                  {['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '00', 'DEL'].map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleKeypadPress(key)}
                      className="h-12 rounded-lg bg-white border border-slate-200 shadow-xs hover:bg-slate-50 active:translate-y-0.5 active:bg-slate-100 font-mono text-base font-semibold text-slate-900 flex items-center justify-center transition-all"
                    >
                      {key === 'DEL' ? <Delete className="w-4 h-4 text-slate-600" /> : key}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleKeypadPress('C')}
                    className="h-11 rounded-lg bg-slate-200 hover:bg-slate-300 active:translate-y-0.5 font-sans text-xs font-semibold text-slate-800 flex items-center justify-center gap-1 transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => handleKeypadPress('CALC')}
                    className="col-span-2 h-11 rounded-lg bg-[#F0AC00] hover:bg-[#D99500] active:translate-y-0.5 font-sans text-xs font-bold text-[#061830] flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Check className="w-4 h-4" />
                    Calculate Savings
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-900">
                    Daily Outage / Night Backup Duration
                  </span>
                  <span className="font-mono text-sm font-bold text-[#0057A8] tabular-nums">
                    {outageHours} Hours
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={18}
                  step={1}
                  value={outageHours}
                  onChange={(e) => {
                    soundEngine.playSliderTick();
                    setOutageHours(parseInt(e.target.value, 10));
                  }}
                  className="w-full accent-[#0057A8] cursor-pointer"
                />
              </div>

              <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-900">
                    Backup Running Load
                  </span>
                  <span className="font-mono text-sm font-bold text-[#0057A8] tabular-nums">
                    {backupLoadKw.toFixed(1)} kW
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={12}
                  step={0.5}
                  value={backupLoadKw}
                  onChange={(e) => {
                    soundEngine.playSliderTick();
                    setBackupLoadKw(parseFloat(e.target.value));
                  }}
                  className="w-full accent-[#F0AC00] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeyClick(7);
                    setBatteryType('lifepo4');
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    batteryType === 'lifepo4'
                      ? 'border-[#0057A8] bg-[#0057A8]/5'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900">LiFePO4 Lithium</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    90% DoD · 6,000+ Cycles · 7 Yr Warranty
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeyClick(2);
                    setBatteryType('tubular');
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    batteryType === 'tubular'
                      ? 'border-[#0057A8] bg-[#0057A8]/5'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900">Tall Tubular Deep-Cycle</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    50% DoD · Cost-Effective Residential
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Engineering Output Card */}
        <div className="lg:col-span-5 rounded-xl bg-slate-50 border border-slate-200 p-5 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0057A8] tracking-wide">
              Recommended Engineering Configuration
            </p>

            {activeTab === 'load' && (
              <div className="mt-3 space-y-3">
                <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
                  <div>
                    <p className="text-xs text-slate-500">Recommended Hybrid Inverter</p>
                    <p className="text-3xl font-display font-bold text-slate-900 tabular-nums">
                      {loadMetrics.recommendedKw} kW
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Running Load</p>
                    <p className="text-lg font-mono font-semibold text-[#0057A8] tabular-nums">
                      {loadMetrics.runningWatts.toLocaleString()} W
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">585W TOPCon Panels</p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      {loadMetrics.panelCount585W} Modules
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Daily Generation</p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      {loadMetrics.dailyKwhYield} kWh / day
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">LiFePO4 Storage</p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      {loadMetrics.recommendedBatteryKwh} kWh
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Est. Turnkey Range</p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      PKR {(loadMetrics.estimatedBudgetPkr / 100000).toFixed(1)} Lac
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'bill' && (
              <div className="mt-3 space-y-3">
                <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
                  <div>
                    <p className="text-xs text-slate-500">Offset System Size</p>
                    <p className="text-3xl font-display font-bold text-slate-900 tabular-nums">
                      {billMetrics.systemKw} kW
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Payback Period</p>
                    <p className="text-lg font-mono font-semibold text-[#D99500] tabular-nums">
                      {billMetrics.paybackYears} Years
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Annual Savings</p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      PKR {Math.round(billMetrics.annualSavings).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">585W Solar Panels</p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      {billMetrics.panelCount} Modules
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-slate-500">25-Year Cumulative Return</p>
                    <p className="font-mono font-semibold text-[#0057A8] tabular-nums">
                      PKR {(billMetrics.twentyFiveYrSavings / 1000000).toFixed(2)} Million
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'backup' && (
              <div className="mt-3 space-y-3">
                <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
                  <div>
                    <p className="text-xs text-slate-500">Required Battery Bank</p>
                    <p className="text-3xl font-display font-bold text-slate-900 tabular-nums">
                      {backupMetrics.actualBankKwh} kWh
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Modules Needed</p>
                    <p className="text-lg font-mono font-semibold text-[#0057A8] tabular-nums">
                      {backupMetrics.moduleCount} Units
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Usable Net Energy</p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      {(backupLoadKw * outageHours).toFixed(1)} kWh
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Est. Battery Cost</p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      PKR {(backupMetrics.estimatedBankCost / 100000).toFixed(2)} Lac
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleBookWithSpecs}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Book Survey with Specs
              </button>
              <a
                href={`https://wa.me/${siteContent.whatsappDigits || '923422900942'}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundEngine.playKeyClick(9)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F0AC00] hover:bg-[#D99500] text-[#061830] text-xs font-bold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Quote
              </a>
            </div>

            <button
              type="button"
              onClick={handleSaveQuote}
              disabled={savingQuote}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:border-[#0057A8] hover:text-[#0057A8] text-slate-700 text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {quoteSaved ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Saved to Firebase Cloud
                </>
              ) : (
                <>
                  <Cloud className="w-3.5 h-3.5 text-[#0057A8]" />
                  {savingQuote
                    ? 'Saving Quote...'
                    : user
                      ? 'Save Quote to Cloud'
                      : 'Sign in & Save Quote'}
                </>
              )}
            </button>

            {quoteError && (
              <p className="text-[11px] text-amber-700 text-center">{quoteError}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
