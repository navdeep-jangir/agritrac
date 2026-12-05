import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TractorListing } from '@/types/database';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { formatCurrency, getImplementHourlyRate, calculateBookingPrice } from '@/lib/utils';
import { MapPin, User, Gauge, ArrowRight, Star, CheckCircle2, Heart } from 'lucide-react';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import { AgritracStore } from '@/lib/store';

interface TractorCardProps {
  tractor: TractorListing;
  durationHours?: number;
  selectedImplements?: string[];
  pricingType?: 'hourly' | 'area';
  areaValue?: number;
  areaUnit?: 'acre' | 'bigha';
  bookingQuery?: string;
  onFavoriteToggle?: (isFav: boolean) => void;
}

export const TractorCard: React.FC<TractorCardProps> = ({
  tractor,
  durationHours = 4,
  selectedImplements = [],
  pricingType = 'hourly',
  areaValue,
  areaUnit,
  bookingQuery,
  onFavoriteToggle,
}) => {
  const { t } = useTranslation();
  const { language } = useLanguage();

  const user = AgritracStore.getCurrentUser();
  const [isFav, setIsFav] = useState(() => AgritracStore.isFavourite(user?.id || '', tractor.id));

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    const newState = AgritracStore.toggleFavourite(user.id, tractor.id);
    setIsFav(newState);
    if (onFavoriteToggle) onFavoriteToggle(newState);
  };

  const primaryImage = tractor.images[0] || DEFAULT_TRACTOR_IMAGE;

  const activeImplements = selectedImplements.filter((sel) =>
    tractor.implements.some((imp) => imp.toLowerCase().includes(sel.toLowerCase()) || sel.toLowerCase().includes(imp.toLowerCase()))
  );
  const pricing = calculateBookingPrice({
    hourlyRate: tractor.hourly_rate,
    durationHours,
    selectedImplements: activeImplements,
  });
  const implementHourlyAddOn = activeImplements.reduce((sum, imp) => sum + getImplementHourlyRate(imp), 0);

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_28px_rgba(20,61,36,0.12)] transition-all duration-300 flex flex-col justify-between group">
      <div>
        {/* Tractor Image */}
        <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
          <img
            src={primaryImage}
            alt={`${tractor.brand} ${tractor.model}`}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Horsepower & RC Verified Badge */}
          <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
            <div className="px-2.5 py-1 bg-[#143D24]/95 backdrop-blur-md text-white font-extrabold text-xs rounded-xl shadow flex items-center gap-1 border border-emerald-400/30">
              <Gauge className="w-3.5 h-3.5 text-[#F4C542]" />
              <span>{tractor.horsepower} HP</span>
            </div>

            <div className="px-2 py-0.5 bg-emerald-600/95 backdrop-blur-md text-white font-black text-[10px] rounded-lg shadow flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-white" />
              <span>{language === 'hi' ? '✓ आरसी सत्यापित' : '✓ RC Verified'}</span>
            </div>
          </div>

          {/* Top-right: Driver Badge + Heart Icon */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            {tractor.has_driver ? (
              <span className="px-2.5 py-1 bg-white/95 backdrop-blur-md text-emerald-900 font-extrabold text-[11px] rounded-xl shadow flex items-center gap-1 border border-emerald-100">
                <User className="w-3 h-3 text-emerald-700" />
                <span>{language === 'hi' ? 'ड्राइवर' : 'Driver'}</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 bg-slate-900/80 backdrop-blur-md text-white font-bold text-[11px] rounded-xl shadow">
                {language === 'hi' ? 'सेल्फ-ड्राइव' : 'Self-Drive'}
              </span>
            )}

            <button
              type="button"
              onClick={handleFavorite}
              aria-label="Toggle favourite"
              className={`p-1.5 rounded-xl backdrop-blur-md transition-all shadow-md cursor-pointer ${
                isFav 
                  ? 'bg-red-500 text-white hover:bg-red-600 border border-red-400' 
                  : 'bg-black/50 text-white hover:bg-black/75 hover:text-red-400 border border-white/20'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
            </button>
          </div>

          {/* Location & Availability & Distance */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-bold drop-shadow">
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg">
                <MapPin className="w-3.5 h-3.5 text-[#F4C542]" />
                <span className="truncate max-w-[100px] sm:max-w-[130px]">{tractor.location_village}</span>
              </div>
              {tractor.distance_km !== undefined && (
                <span className="bg-emerald-950/80 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-bold text-emerald-300 border border-emerald-500/30 flex items-center gap-0.5">
                  <span>📍</span>
                  <span>{Math.min(9.4, Math.max(1.5, tractor.distance_km)).toFixed(1)} km</span>
                </span>
              )}
            </div>

            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold backdrop-blur-md flex items-center gap-1 border ${
              tractor.status === 'active' 
                ? 'bg-emerald-900/80 text-emerald-200 border-emerald-500/40' 
                : 'bg-amber-900/80 text-amber-200 border-amber-500/40'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${tractor.status === 'active' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span>{tractor.status === 'active' ? (language === 'hi' ? 'उपलब्ध' : 'Available') : (language === 'hi' ? 'कार्यरत' : 'In Use')}</span>
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800">
                  {tractor.brand}
                </span>
                <span className="text-[10px] font-mono text-slate-400 font-bold">
                  • {tractor.year_of_mfg || '2024'}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                {tractor.brand} {tractor.model}
              </h3>
            </div>
            <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200/60 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-black text-slate-800">{tractor.rating.toFixed(1)}</span>
            </div>
          </div>

          {/* Implements chips with transparent rate additions */}
          {tractor.implements.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tractor.implements.slice(0, 3).map((imp) => {
                const addOnRate = getImplementHourlyRate(imp);
                return (
                  <span
                    key={imp}
                    className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold flex items-center gap-1"
                  >
                    <span>{imp}</span>
                    <span className="text-[10px] text-emerald-700 font-mono">+₹{addOnRate}/h</span>
                  </span>
                );
              })}
              {tractor.implements.length > 3 && (
                <span className="text-[10px] text-slate-400 font-bold self-center">
                  +{tractor.implements.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pricing & "Select Tractor" Button */}
      <div className="p-4 sm:p-5 pt-3 border-t border-slate-100 bg-slate-50/50 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold text-slate-400 block uppercase">
              {language === 'hi' ? 'किराया दर' : 'Base Hourly Rate'}
            </span>
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="text-lg font-black text-[#143D24]">
                {formatCurrency(tractor.hourly_rate)}
              </span>
              <span className="text-xs text-slate-500 font-semibold">{t('tractor.perHour')}</span>
              {implementHourlyAddOn > 0 && (
                <span className="text-[11px] font-bold text-emerald-700 font-mono">
                  +₹{implementHourlyAddOn}/hr {activeImplements.join(', ')}
                </span>
              )}
            </div>
          </div>

          <Link
            to={`/book/${tractor.id}${bookingQuery ? `?${bookingQuery}` : ''}`}
            className="py-2.5 px-4 bg-[#143D24] hover:bg-[#0d2a18] text-white font-black text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>{t('tractor.selectTractor')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Live Calculated Total Price Pill */}
        <div className="px-3 py-1.5 rounded-xl bg-emerald-100/80 border border-emerald-200 flex items-center justify-between text-xs">
          <span className="font-bold text-emerald-900">
            {pricingType === 'area' && areaValue && areaUnit
              ? language === 'hi'
                ? `कुल (${areaValue} ${areaUnit === 'acre' ? 'एकड़' : 'बीघा'} • ~${durationHours} घंटे):`
                : `Total for ${areaValue} ${areaUnit === 'acre' ? 'Acre' : 'Bigha'} (~${durationHours} hrs):`
              : language === 'hi'
              ? `कुल (${durationHours} घंटे के लिए):`
              : `Total for ${durationHours} hrs:`}
          </span>
          <span className="font-black text-emerald-950 font-mono text-sm">
            {formatCurrency(pricing.total)}
          </span>
        </div>
      </div>
    </div>
  );
};
