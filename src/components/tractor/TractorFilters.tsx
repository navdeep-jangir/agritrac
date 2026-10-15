import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { Filter, RotateCcw, Check, Sparkles } from 'lucide-react';

export interface FilterState {
  searchQuery: string;
  minHP: number;
  maxPrice: number;
  driverOption: 'all' | 'with_driver' | 'without_driver';
  selectedImplements: string[];
  sortBy: 'distance' | 'price_low' | 'rating';
}

interface TractorFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onReset: () => void;
}

const AVAILABLE_IMPLEMENTS = [
  'Rotavator',
  'Cultivator',
  'MB Plough',
  'Trolley',
  'Disc Harrow',
  'Laser Leveller',
  'Multi-Crop Thresher',
];

const HP_PRESETS = [
  { label: 'All HP', value: 0 },
  { label: '40+ HP', value: 40 },
  { label: '45+ HP', value: 45 },
  { label: '50+ HP', value: 50 },
  { label: '55+ HP', value: 55 },
];

export const TractorFilters: React.FC<TractorFiltersProps> = ({
  filters,
  onChange,
  onReset,
}) => {
  const { t } = useTranslation();
  const { language } = useLanguage();

  const handleImplementToggle = (imp: string) => {
    const next = filters.selectedImplements.includes(imp)
      ? filters.selectedImplements.filter(i => i !== imp)
      : [...filters.selectedImplements, imp];
    onChange({ ...filters, selectedImplements: next });
  };

  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-6">
      {/* Filter Header & Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 font-black text-slate-800 text-sm">
          <Filter className="w-4 h-4 text-emerald-700" />
          <span>{t('search.filters')}</span>
        </div>
        <button
          onClick={onReset}
          className="text-xs font-bold text-slate-500 hover:text-emerald-700 flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{t('search.reset')}</span>
        </button>
      </div>

      {/* Sort By */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-2">
          {t('search.sortBy')}
        </label>
        <select
          value={filters.sortBy}
          onChange={(e) => onChange({ ...filters, sortBy: e.target.value as FilterState['sortBy'] })}
          aria-label={t('search.sortBy')}
          className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-800"
        >
          <option value="distance">{t('search.sortDistance')}</option>
          <option value="price_low">{t('search.sortPriceLow')}</option>
          <option value="rating">{t('search.sortRating')}</option>
        </select>
      </div>

      {/* Horsepower Filter (HP) */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-2">
          {t('search.horsepower')}
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {HP_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => onChange({ ...filters, minHP: preset.value })}
              className={`py-1.5 px-2 text-xs font-bold rounded-xl border text-center transition-all ${
                filters.minHP === preset.value
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Max Hourly Rate Slider */}
      <div>
        <div className="flex justify-between items-center mb-1 text-xs font-bold text-slate-700">
          <span>{t('search.maxHourlyRate')}</span>
          <span className="text-emerald-700 font-extrabold">₹{filters.maxPrice}/hr</span>
        </div>
        <input
          type="range"
          min="400"
          max="1200"
          step="50"
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          aria-label={t('search.maxHourlyRate')}
          className="w-full accent-emerald-700 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
          <span>₹400</span>
          <span>₹800</span>
          <span>₹1200</span>
        </div>
      </div>

      {/* Driver Availability */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-2">
          {t('search.driverOption')}
        </label>
        <div className="space-y-1.5">
          {[
            { id: 'all', label: t('search.allDrivers') },
            { id: 'with_driver', label: t('search.withDriverOnly') },
            { id: 'without_driver', label: t('search.withoutDriver') },
          ].map((option) => (
            <label
              key={option.id}
              className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium cursor-pointer border transition-colors ${
                filters.driverOption === option.id
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300 font-bold'
                  : 'text-slate-600 border-transparent hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="driverOption"
                checked={filters.driverOption === option.id}
                onChange={() => onChange({ ...filters, driverOption: option.id as FilterState['driverOption'] })}
                className="accent-emerald-700"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Implements / Attachments */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-2">
          {t('search.implements')}
        </label>
        <div className="space-y-1.5">
          {AVAILABLE_IMPLEMENTS.map((imp) => {
            const checked = filters.selectedImplements.includes(imp);
            return (
              <label
                key={imp}
                className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer border transition-colors ${
                  checked
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200 font-bold'
                    : 'text-slate-600 border-slate-100 hover:bg-slate-50'
                }`}
              >
                <span>{imp}</span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleImplementToggle(imp)}
                  className="rounded accent-emerald-700"
                />
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
};
