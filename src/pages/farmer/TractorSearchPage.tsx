import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { TractorCard } from '@/components/tractor/TractorCard';
import { LocationAutocomplete } from '@/components/common/LocationAutocomplete';
import { convertAreaToHours } from '@/lib/utils';
import { detectUserLocation, isPlaceholderLocation, DEFAULT_FALLBACK_LOCATION } from '@/lib/locationService';
import {
  SlidersHorizontal,
  ArrowLeft,
  Minus,
  Plus,
  Clock,
  Sparkles,
} from 'lucide-react';

export const TractorSearchPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();
  const isHi = language === 'hi';

  // Pre-filled from homepage, voice assistant, or direct search
  const rawLocationParam = searchParams.get('location') || searchParams.get('q') || searchParams.get('brand') || '';
  const initialLocation = isPlaceholderLocation(rawLocationParam) ? '' : rawLocationParam;
  const dateParam = searchParams.get('date') || '';
  const timeParam = searchParams.get('time') || '08:00';
  const hoursParam = Number(searchParams.get('hours')) || 4;
  const pricingTypeParam = (searchParams.get('pricingType') as 'hourly' | 'area') || 'hourly';
  const areaUnitParam = (searchParams.get('areaUnit') as 'bigha' | 'acre') || 'bigha';
  const areaValueParam = Number(searchParams.get('areaValue')) || 2;
  const implementParam = searchParams.get('implement') || searchParams.get('implements')?.split(',')[0] || 'all';
  const hpParam = Number(searchParams.get('hp')) || 0;

  // Interactive Search & Schedule State
  const [searchQuery, setSearchQuery] = useState<string>(initialLocation);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [pricingType, setPricingType] = useState<'hourly' | 'area'>(pricingTypeParam);
  const [durationHours, setDurationHours] = useState<number>(Math.max(1, Math.min(24, hoursParam)));
  const [areaUnit, setAreaUnit] = useState<'bigha' | 'acre'>(areaUnitParam);
  const [areaValue, setAreaValue] = useState<number>(Math.max(1, Math.min(50, areaValueParam)));

  const [minHP, setMinHP] = useState<number>(hpParam);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(implementParam !== 'all');
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [selectedImplement, setSelectedImplement] = useState<string>(implementParam || 'all');

  const effectiveHours = pricingType === 'area' ? convertAreaToHours(areaValue, areaUnit) : durationHours;

  const handleDetectLocation = async () => {
    setIsDetectingLocation(true);
    const res = await detectUserLocation();
    setSearchQuery(res.location);
    setIsDetectingLocation(false);
  };

  const allTractors = AgritracStore.getTractors();

  // Filter & prioritize tractors based on Location, Implement, and HP
  const filteredTractors = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const qTokens = q.split(/[\s,]+/).filter((tok) => tok.length >= 3);

    const matching = allTractors.filter((tractor) => {
      if (tractor.status !== 'active') return false;
      if (minHP > 0 && tractor.horsepower < minHP) return false;
      if (tractor.hourly_rate > maxPrice) return false;

      if (
        selectedImplement !== 'all' &&
        !tractor.implements.some(
          (imp) =>
            imp.toLowerCase().includes(selectedImplement.toLowerCase()) ||
            selectedImplement.toLowerCase().includes(imp.toLowerCase())
        )
      ) {
        return false;
      }

      // If the user explicitly typed a tractor brand/model name, filter to matching brand/model
      const isBrandOrModelQuery =
        q.length > 0 &&
        allTractors.some(
          (t) =>
            t.brand.toLowerCase().includes(q) ||
            t.model.toLowerCase().includes(q)
        );

      if (isBrandOrModelQuery) {
        return (
          tractor.brand.toLowerCase().includes(q) ||
          tractor.model.toLowerCase().includes(q)
        );
      }

      return true;
    });

    // Prioritize location matches first, then sort by distance
    return matching.sort((a, b) => {
      if (qTokens.length > 0) {
        const aLoc = `${a.location_village} ${a.district} ${a.state}`.toLowerCase();
        const bLoc = `${b.location_village} ${b.district} ${b.state}`.toLowerCase();
        const aMatch = qTokens.some((tok) => aLoc.includes(tok)) ? 1 : 0;
        const bMatch = qTokens.some((tok) => bLoc.includes(tok)) ? 1 : 0;
        if (aMatch !== bMatch) return bMatch - aMatch;
      }
      return (a.distance_km || 5) - (b.distance_km || 5);
    });
  }, [allTractors, searchQuery, minHP, maxPrice, selectedImplement]);

  const activeImplementsArray = selectedImplement !== 'all' ? [selectedImplement] : [];
  const displayLocation = searchQuery.trim() || DEFAULT_FALLBACK_LOCATION;

  return (
    <div className="min-h-screen bg-[#F7FAF5] pb-28 lg:pb-16 pt-4 sm:pt-6 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Interactive Search & Schedule Bar */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex items-center gap-2.5 flex-1">
              <Link
                to="/"
                className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors shrink-0"
                title="Back to Home"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <LocationAutocomplete
                value={searchQuery}
                onChange={setSearchQuery}
                onDetectGPS={handleDetectLocation}
                isDetecting={isDetectingLocation}
                className="flex-1"
              />
            </div>

            {/* Rental Basis Switcher: By Hour vs By Field Area */}
            <div className="inline-flex rounded-2xl bg-[#F3F3F3] p-1 border border-slate-200 self-start md:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setPricingType('hourly')}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  pricingType === 'hourly' ? 'bg-[#143D24] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isHi ? 'प्रति घंटा' : 'By Hour'}
              </button>
              <button
                type="button"
                onClick={() => setPricingType('area')}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  pricingType === 'area' ? 'bg-[#143D24] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isHi ? 'एकड़ / बीघा' : 'By Field Area'}
              </button>
            </div>
          </div>

          {/* Flexible Duration or Area Controls */}
          {pricingType === 'hourly' ? (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1 mr-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{isHi ? 'अवधि:' : 'Duration:'}</span>
                </span>
                {[1, 2, 4, 6, 8].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setDurationHours(h)}
                    className={`px-3 py-1 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                      durationHours === h
                        ? 'bg-[#143D24] text-white border-[#143D24]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1">
                <span className="text-[11px] font-bold text-slate-600">
                  {isHi ? 'कस्टम:' : 'Custom:'}
                </span>
                <button
                  type="button"
                  aria-label="Decrease hours"
                  onClick={() => setDurationHours((h) => Math.max(1, h - 1))}
                  className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={24}
                  aria-label="Custom hours"
                  value={durationHours}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) setDurationHours(Math.max(1, Math.min(24, val)));
                  }}
                  className="w-11 text-center text-xs font-black bg-white border border-slate-200 rounded-lg py-0.5 text-slate-900"
                />
                <button
                  type="button"
                  aria-label="Increase hours"
                  onClick={() => setDurationHours((h) => Math.min(24, h + 1))}
                  className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <span className="text-[11px] font-bold text-slate-500">hrs</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex rounded-xl bg-slate-100 p-0.5 border border-slate-200 mr-1">
                  <button
                    type="button"
                    onClick={() => setAreaUnit('bigha')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer ${
                      areaUnit === 'bigha' ? 'bg-[#143D24] text-white' : 'text-slate-700'
                    }`}
                  >
                    {isHi ? 'बीघा (Bigha)' : 'Bigha'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAreaUnit('acre')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer ${
                      areaUnit === 'acre' ? 'bg-[#143D24] text-white' : 'text-slate-700'
                    }`}
                  >
                    {isHi ? 'एकड़ (Acre)' : 'Acre'}
                  </button>
                </div>

                {[1, 2, 3, 5, 10].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAreaValue(val)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                      areaValue === val
                        ? 'bg-[#143D24] text-white border-[#143D24]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1">
                <button
                  type="button"
                  aria-label="Decrease area"
                  onClick={() => setAreaValue((v) => Math.max(1, v - 1))}
                  className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={50}
                  aria-label="Custom area"
                  value={areaValue}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) setAreaValue(Math.max(1, Math.min(50, val)));
                  }}
                  className="w-11 text-center text-xs font-black bg-white border border-slate-200 rounded-lg py-0.5 text-slate-900"
                />
                <button
                  type="button"
                  aria-label="Increase area"
                  onClick={() => setAreaValue((v) => Math.min(50, v + 1))}
                  className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <span className="text-[11px] font-bold text-slate-500">
                  {areaUnit === 'acre' ? (isHi ? 'एकड़' : 'Acre') : (isHi ? 'बीघा' : 'Bigha')} (~{effectiveHours}h)
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Implement & HP Pill Filters */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
          <div className="flex items-center gap-1.5 shrink-0">
            {[
              { id: 'all', label: isHi ? 'सभी उपकरण' : 'All Implements' },
              { id: 'Rotavator', label: isHi ? 'रोटावेटर' : 'Rotavator' },
              { id: 'Cultivator', label: isHi ? 'कल्टीवेटर' : 'Cultivator' },
              { id: 'Trolley', label: isHi ? 'ट्रॉली' : 'Trolley' },
              { id: 'Seed Drill', label: isHi ? 'सीड ड्रिल' : 'Seed Drill' },
            ].map((imp) => (
              <button
                key={imp.id}
                type="button"
                onClick={() => setSelectedImplement(imp.id)}
                className={`py-1.5 px-3 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                  selectedImplement === imp.id
                    ? 'bg-[#1F6B3B] text-white border-[#1F6B3B] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {imp.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="py-1.5 px-3 rounded-full text-xs font-extrabold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 flex items-center gap-1 shrink-0 ml-auto cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isHi ? 'HP व कीमत' : 'HP & Price'}</span>
          </button>
        </div>

        {/* Advanced Filter Collapse Sheet */}
        {showAdvancedFilters && (
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wide">
                {isHi ? 'अतिरिक्त फ़िल्टर' : 'Additional Filters'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMinHP(0);
                  setMaxPrice(1500);
                  setSelectedImplement('all');
                }}
                className="text-xs text-slate-500 font-bold hover:text-red-600 cursor-pointer"
              >
                {isHi ? 'रीसेट' : 'Reset'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'न्यूनतम अश्वशक्ति (Min HP):' : 'Minimum Horsepower:'} {minHP > 0 ? `${minHP}+ HP` : 'All'}
                </label>
                <div className="flex gap-1.5">
                  {[0, 45, 50, 55].map((hp) => (
                    <button
                      key={hp}
                      type="button"
                      onClick={() => setMinHP(hp)}
                      className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                        minHP === hp
                          ? 'bg-[#143D24] text-white border-[#143D24]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {hp === 0 ? 'All' : `${hp}+ HP`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'अधिकतम प्रति घंटा किराया:' : 'Max Hourly Rate:'} ₹{maxPrice}/hr
                </label>
                <input
                  type="range"
                  min="400"
                  max="1500"
                  step="50"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>
            </div>
          </div>
        )}

        {/* Clear Summary Bar Above Tractor List */}
        <div className="px-4 py-3 rounded-2xl bg-emerald-900 text-white text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F4C542] shrink-0" />
            <span>
              {isHi
                ? `${displayLocation} के पास ${filteredTractors.length} ट्रैक्टर • ${
                    pricingType === 'area'
                      ? `${areaValue} ${areaUnit === 'acre' ? 'एकड़' : 'बीघा'} (~${effectiveHours} घंटे)`
                      : `${effectiveHours} घंटे`
                  }${selectedImplement !== 'all' ? ` • ${selectedImplement} सहित` : ''}`
                : `Showing ${filteredTractors.length} tractors near ${displayLocation} • ${
                    pricingType === 'area'
                      ? `${areaValue} ${areaUnit === 'acre' ? 'Acre' : 'Bigha'} (~${effectiveHours} hrs)`
                      : `${effectiveHours} Hours`
                  }${selectedImplement !== 'all' ? ` • With ${selectedImplement}` : ''}`}
            </span>
          </div>
          <span className="text-[11px] text-emerald-200 font-semibold">
            {isHi ? 'ऑपरेटर व डीज़ल शामिल' : 'All-Inclusive Pricing'}
          </span>
        </div>

        {/* Tractor Listings */}
        {filteredTractors.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <p className="text-sm font-bold text-slate-700">
              {t('search.noResults')}
            </p>
            <button
              onClick={() => {
                setMinHP(0);
                setSearchQuery('');
                setMaxPrice(1500);
                setSelectedImplement('all');
              }}
              className="py-2.5 px-5 bg-[#1F6B3B] text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              {isHi ? 'सभी ट्रैक्टर देखें' : 'View All Tractors'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTractors.map((tractor) => {
              const qp = new URLSearchParams();
              if (searchQuery.trim()) qp.set('location', searchQuery.trim());
              if (dateParam) qp.set('date', dateParam);
              if (timeParam) qp.set('time', timeParam);
              qp.set('hours', String(effectiveHours));
              qp.set('pricingType', pricingType);
              if (pricingType === 'area') {
                qp.set('areaUnit', areaUnit);
                qp.set('areaValue', String(areaValue));
              }
              if (selectedImplement !== 'all') qp.set('implement', selectedImplement);

              return (
                <TractorCard
                  key={tractor.id}
                  tractor={tractor}
                  durationHours={effectiveHours}
                  selectedImplements={activeImplementsArray}
                  pricingType={pricingType}
                  areaValue={areaValue}
                  areaUnit={areaUnit}
                  bookingQuery={qp.toString()}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
