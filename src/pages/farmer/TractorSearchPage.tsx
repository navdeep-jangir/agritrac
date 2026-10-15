import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { TractorCard } from '@/components/tractor/TractorCard';
import {
  MapPin,
  Calendar,
  SlidersHorizontal,
  X,
  Search,
  Filter,
  ArrowLeft,
  ChevronDown
} from 'lucide-react';

export const TractorSearchPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();

  // Pre-filled from homepage or direct search
  const locationParam = searchParams.get('location') || searchParams.get('q') || '';
  const dateParam = searchParams.get('date') || '';
  const timeParam = searchParams.get('time') || '08:00';
  const hoursParam = Number(searchParams.get('hours')) || 4;

  // Simple Essential Filters (Uber/Rapido style)
  const [minHP, setMinHP] = useState<number>(0);
  const [driverOnly, setDriverOnly] = useState<boolean>(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(1200);
  const [selectedImplement, setSelectedImplement] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>(locationParam);

  const allTractors = AgritracStore.getTractors();

  // Filter tractors
  const filteredTractors = useMemo(() => {
    return allTractors.filter((tractor) => {
      if (tractor.status !== 'active') return false;

      // Location / query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          tractor.location_village.toLowerCase().includes(q) ||
          tractor.district.toLowerCase().includes(q) ||
          tractor.brand.toLowerCase().includes(q) ||
          tractor.model.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Horsepower quick filter
      if (minHP > 0 && tractor.horsepower < minHP) return false;

      // Driver toggle
      if (driverOnly && !tractor.has_driver) return false;

      // Max price
      if (tractor.hourly_rate > maxPrice) return false;

      // Implements
      if (selectedImplement !== 'all' && !tractor.implements.includes(selectedImplement)) {
        return false;
      }

      return true;
    }).sort((a, b) => (a.distance_km || 5) - (b.distance_km || 5));
  }, [allTractors, searchQuery, minHP, driverOnly, maxPrice, selectedImplement]);

  return (
    <div className="min-h-screen bg-[#F7FAF5] pb-28 lg:pb-16 pt-4 sm:pt-6 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Ride Details Bar (Like Uber: shows pickup location & schedule with Edit) */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              title="Change Search"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black text-slate-900">
                  📍 {searchQuery || 'रामपुर (Rampur)'}
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs sm:text-sm font-bold text-slate-600">
                  ⏱️ {hoursParam} {t('home.hours')}
                </span>
              </div>
              <p className="text-xs text-emerald-800 font-semibold mt-0.5">
                {filteredTractors.length} {language === 'hi' ? 'ट्रैक्टर तुरंत उपलब्ध हैं' : 'tractors ready to rent'}
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="text-xs font-black text-[#1F6B3B] hover:text-[#12452A] underline self-end sm:self-auto"
          >
            {language === 'hi' ? 'बदलें (Change)' : 'Edit Schedule'}
          </Link>
        </div>

        {/* Quick Uber-Style Pill Filters */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Quick HP Chips */}
            {[
              { label: 'All', labelHi: 'सभी HP', val: 0 },
              { label: '45+ HP', labelHi: '45+ HP', val: 45 },
              { label: '50+ HP', labelHi: '50+ HP', val: 50 },
            ].map((chip) => (
              <button
                key={chip.val}
                type="button"
                onClick={() => setMinHP(chip.val)}
                className={`py-1.5 px-3 rounded-full text-xs font-extrabold border transition-all ${
                  minHP === chip.val
                    ? 'bg-[#1F6B3B] text-white border-[#1F6B3B] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {language === 'hi' ? chip.labelHi : chip.label}
              </button>
            ))}

            {/* Quick Driver Toggle */}
            <button
              type="button"
              onClick={() => setDriverOnly(!driverOnly)}
              className={`py-1.5 px-3 rounded-full text-xs font-extrabold border transition-all ${
                driverOnly
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              ✓ {language === 'hi' ? 'ड्राइवर सहित' : 'With Driver'}
            </button>
          </div>

          {/* Optional Advanced Filter Button */}
          <button
            type="button"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="py-1.5 px-3 rounded-full text-xs font-extrabold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 flex items-center gap-1 shrink-0 ml-auto"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'फ़िल्टर' : 'More'}</span>
          </button>
        </div>

        {/* Advanced Filter Collapse Sheet */}
        {showAdvancedFilters && (
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wide">
                {language === 'hi' ? 'अतिरिक्त फ़िल्टर' : 'Additional Filters'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMinHP(0);
                  setDriverOnly(false);
                  setMaxPrice(1200);
                  setSelectedImplement('all');
                }}
                className="text-xs text-slate-500 font-bold hover:text-red-600"
              >
                {language === 'hi' ? 'रीसेट' : 'Reset'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {language === 'hi' ? 'अधिकतम किराया:' : 'Max Hourly Rate:'} ₹{maxPrice}/hr
                </label>
                <input
                  type="range"
                  min="400"
                  max="1200"
                  step="50"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {language === 'hi' ? 'कृषि उपकरण:' : 'Required Implement:'}
                </label>
                <select
                  value={selectedImplement}
                  onChange={(e) => setSelectedImplement(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                >
                  <option value="all">{language === 'hi' ? 'सभी उपकरण' : 'Any Implement'}</option>
                  <option value="Rotavator">रोटावेटर (Rotavator)</option>
                  <option value="Cultivator">कल्टीवेटर (Cultivator)</option>
                  <option value="Laser Leveller">लेजर लेवलर (Laser Leveller)</option>
                  <option value="MB Plough">एम.बी. हल (MB Plough)</option>
                  <option value="Trolley">ट्रॉली (Trolley)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Tractor Listings (Uber-Style List) */}
        {filteredTractors.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <p className="text-sm font-bold text-slate-700">
              {t('search.noResults')}
            </p>
            <button
              onClick={() => {
                setMinHP(0);
                setDriverOnly(false);
                setSearchQuery('');
                setMaxPrice(1200);
                setSelectedImplement('all');
              }}
              className="py-2.5 px-5 bg-[#1F6B3B] text-white font-bold text-xs rounded-xl"
            >
              {language === 'hi' ? 'सभी ट्रैक्टर देखें' : 'View All Tractors'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTractors.map((tractor) => (
              <TractorCard
                key={tractor.id}
                tractor={tractor}
                durationHours={hoursParam}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
