import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { formatCurrency } from '@/lib/utils';
import { Calculator, Sparkles, ArrowRight, Check, Compass, ShieldCheck } from 'lucide-react';

interface FieldSizeCalculatorProps {
  onBookWithEstimate?: (estimate: {
    acres: number;
    hours: number;
    implement: string;
    hpRange: string;
  }) => void;
}

export const FieldSizeCalculator: React.FC<FieldSizeCalculatorProps> = ({ onBookWithEstimate }) => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [size, setSize] = useState<number>(3);
  const [unit, setUnit] = useState<'acre' | 'bigha'>('acre');
  const [hpRange, setHpRange] = useState<string>('45-55');
  const [selectedImplement, setSelectedImplement] = useState<string>('Rotavator');

  const IMPLEMENTS_SPECS: Record<string, { nameHi: string; nameEn: string; rate: number; hrsPerAcre: number }> = {
    'Rotavator': { nameHi: 'रोटावेटर', nameEn: 'Rotavator', rate: 250, hrsPerAcre: 1.2 },
    'Cultivator': { nameHi: 'कल्टीवेटर', nameEn: 'Cultivator', rate: 150, hrsPerAcre: 0.8 },
    'Plough': { nameHi: 'एमबी प्लाउ', nameEn: 'MB Plough', rate: 180, hrsPerAcre: 1.5 },
    'Seed Drill': { nameHi: 'सीड ड्रिल', nameEn: 'Seed Drill', rate: 200, hrsPerAcre: 1.0 },
    'None': { nameHi: 'केवल ट्रैक्टर (कोई उपकरण नहीं)', nameEn: 'Tractor Only', rate: 0, hrsPerAcre: 0.7 }
  };

  // 1 Acre = 5 Bigha
  const effectiveAcres = unit === 'acre' ? Math.max(0.5, size) : Math.max(0.5, size / 5);
  const spec = IMPLEMENTS_SPECS[selectedImplement] || IMPLEMENTS_SPECS['Rotavator'];

  // Base tractor hourly rate by HP
  const baseTractorHourly = hpRange === '35-45' ? 700 : hpRange === '45-55' ? 850 : 1000;
  const implementHourly = spec.rate;
  const totalHourly = baseTractorHourly + implementHourly;

  // Estimated hours: effectiveAcres * hrsPerAcre (rounded to 0.5)
  const estimatedHours = Math.max(1, Math.round(effectiveAcres * spec.hrsPerAcre * 2) / 2);
  const tractorCost = baseTractorHourly * estimatedHours;
  const implementCost = implementHourly * estimatedHours;
  const serviceFee = 80;
  const totalCost = tractorCost + implementCost + serviceFee;

  const handleApply = () => {
    if (onBookWithEstimate) {
      onBookWithEstimate({
        acres: effectiveAcres,
        hours: estimatedHours,
        implement: selectedImplement === 'None' ? '' : selectedImplement,
        hpRange
      });
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-100 shadow-xs">
            <Calculator className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">
              {isHi ? 'खेत का आकार व खर्च कैलकुलेटर' : 'Field Size & Cost Calculator'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {isHi ? 'अपने खेत के अनुसार आवश्यक समय और किराये का सटीक अनुमान लगाएं' : 'Get instant estimation of working hours and total rental cost for your field'}
            </p>
          </div>
        </div>

        <div className="inline-flex p-1 bg-slate-100 rounded-xl self-start sm:self-center">
          <button
            type="button"
            onClick={() => setUnit('acre')}
            className={`px-4 py-1.5 text-xs font-black rounded-lg transition-all ${
              unit === 'acre' ? 'bg-[#143D24] text-white shadow' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isHi ? 'एकड़ (Acre)' : 'Acres'}
          </button>
          <button
            type="button"
            onClick={() => setUnit('bigha')}
            className={`px-4 py-1.5 text-xs font-black rounded-lg transition-all ${
              unit === 'bigha' ? 'bg-[#143D24] text-white shadow' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isHi ? 'बीघा (1 एकड़ = 5 बीघा)' : 'Bigha (1 Acre = 5 Bigha)'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Input Parameters */}
        <div className="lg:col-span-7 space-y-6">
          {/* Field Size Slider / Number */}
          <div>
            <div className="flex justify-between items-baseline mb-2">
              <label className="text-sm font-extrabold text-slate-800">
                {isHi ? 'खेत का कुल क्षेत्रफल' : 'Total Field Area'}
              </label>
              <span className="text-base font-black text-emerald-800">
                {size} {unit === 'acre' ? (isHi ? 'एकड़' : 'Acres') : (isHi ? 'बीघा' : 'Bigha')}
                {unit === 'bigha' && (
                  <span className="text-xs font-semibold text-slate-500 ml-1">
                    (≈ {(size / 5).toFixed(1)} {isHi ? 'एकड़' : 'Acres'})
                  </span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0.5"
                max={unit === 'acre' ? '25' : '100'}
                step="0.5"
                value={size}
                onChange={(e) => setSize(parseFloat(e.target.value) || 1)}
                className="w-full accent-emerald-700 h-2 bg-slate-200 rounded-lg cursor-pointer"
              />
              <input
                type="number"
                min="0.5"
                max="200"
                step="0.5"
                value={size}
                onChange={(e) => setSize(parseFloat(e.target.value) || 1)}
                className="w-20 px-3 py-1.5 border border-slate-300 rounded-xl text-center font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Horsepower requirement */}
          <div>
            <label className="text-sm font-extrabold text-slate-800 block mb-2">
              {isHi ? 'ट्रैक्टर अश्वशक्ति (Horsepower Tier)' : 'Required Tractor Horsepower'}
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: '35-45', label: '35 - 45 HP', sub: isHi ? 'हल्का कार्य / बुवाई' : 'Light Work / Seeding' },
                { id: '45-55', label: '45 - 55 HP', sub: isHi ? 'मध्यम / रोटावेटर' : 'Standard / Rotavator' },
                { id: '55+', label: '55+ HP', sub: isHi ? 'गहरी जुताई / प्लाउ' : 'Heavy Ploughs' }
              ].map(hp => (
                <button
                  key={hp.id}
                  type="button"
                  onClick={() => setHpRange(hp.id)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    hpRange === hp.id
                      ? 'border-emerald-600 bg-emerald-50/60 shadow-xs ring-1 ring-emerald-600'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs sm:text-sm font-black text-slate-900">{hp.label}</p>
                  <p className="text-[11px] text-slate-500 font-medium truncate">{hp.sub}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Agricultural Implement */}
          <div>
            <label className="text-sm font-extrabold text-slate-800 block mb-2">
              {isHi ? 'कृषि उपकरण (Agricultural Implement)' : 'Select Agricultural Implement'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {Object.entries(IMPLEMENTS_SPECS).map(([key, data]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedImplement(key)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedImplement === key
                      ? 'border-emerald-600 bg-emerald-50/60 shadow-xs ring-1 ring-emerald-600'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs sm:text-sm font-black text-slate-900">
                    {isHi ? data.nameHi : data.nameEn}
                  </p>
                  <p className="text-[11px] font-bold text-emerald-800 font-mono mt-0.5">
                    {data.rate > 0 ? `+₹${data.rate}/h` : (isHi ? 'शामिल नहीं' : 'None')}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Calculation Result Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-[#143D24] text-white rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                {isHi ? 'अनुमानित गणना' : 'Estimate Summary'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-black border border-emerald-400/30">
                {isHi ? 'सटीक दर' : 'Fair Price'}
              </span>
            </div>

            <div className="py-5 space-y-3.5 text-sm">
              <div className="flex justify-between items-center text-slate-300">
                <span>{isHi ? 'अनुमानित कार्य अवधि' : 'Estimated Work Time'}:</span>
                <span className="font-black text-white text-base font-mono">
                  {estimatedHours} {isHi ? 'घंटे' : 'hours'}
                </span>
              </div>

              <div className="flex justify-between items-center text-slate-300">
                <span>{isHi ? 'ट्रैक्टर किराया' : 'Tractor Base Rate'}:</span>
                <span className="font-bold text-white font-mono">
                  {formatCurrency(tractorCost)} ({estimatedHours}h × ₹{baseTractorHourly})
                </span>
              </div>

              {implementCost > 0 && (
                <div className="flex justify-between items-center text-slate-300">
                  <span>{isHi ? 'उपकरण शुल्क' : 'Implement Add-on'}:</span>
                  <span className="font-bold text-emerald-300 font-mono">
                    +{formatCurrency(implementCost)} ({estimatedHours}h × ₹{spec.rate})
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center text-slate-300">
                <span>{isHi ? 'प्लेटफ़ॉर्म सुरक्षा शुल्क' : 'Platform & Safety Fee'}:</span>
                <span className="font-bold text-white font-mono">+{formatCurrency(serviceFee)}</span>
              </div>

              <div className="pt-3 border-t border-white/15 flex justify-between items-baseline">
                <div>
                  <span className="text-xs text-emerald-200 block font-bold uppercase">
                    {isHi ? 'कुल अनुमानित खर्च' : 'Total Estimated Cost'}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {isHi ? 'डीजल व ऑपरेटर सहित' : 'Includes diesel & operator'}
                  </span>
                </div>
                <span className="text-2xl sm:text-3xl font-black text-[#F4C542] font-mono">
                  {formatCurrency(totalCost)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="button"
              onClick={handleApply}
              className="w-full py-3.5 px-4 bg-[#F4C542] hover:bg-amber-400 text-slate-950 font-black text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-slate-900" />
              <span>{isHi ? 'इस अनुमान के साथ ट्रैक्टर खोजें' : 'Find Tractors for this Work'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
