import React from 'react';
import { Link } from 'react-router-dom';
import { TractorListing } from '@/types/database';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { formatCurrency } from '@/lib/utils';
import { MapPin, User, Gauge, ArrowRight, Star } from 'lucide-react';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';

interface TractorCardProps {
  tractor: TractorListing;
  durationHours?: number;
}

export const TractorCard: React.FC<TractorCardProps> = ({ tractor, durationHours = 4 }) => {
  const { t } = useTranslation();
  const { language } = useLanguage();

  const primaryImage = tractor.images[0] || DEFAULT_TRACTOR_IMAGE;
  const estimatedTotal = tractor.hourly_rate * durationHours + (tractor.has_driver ? tractor.driver_hourly_rate * durationHours : 0);

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_10px_25px_rgba(31,107,59,0.1)] transition-all duration-300 flex flex-col justify-between group">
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

          {/* Horsepower Badge */}
          <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#1F6B3B]/95 backdrop-blur-md text-white font-extrabold text-xs rounded-xl shadow flex items-center gap-1 border border-emerald-400/30">
            <Gauge className="w-3.5 h-3.5 text-[#F4C542]" />
            <span>{tractor.horsepower} HP</span>
          </div>

          {/* Driver availability badge */}
          <div className="absolute top-3 right-3">
            {tractor.has_driver ? (
              <span className="px-2.5 py-1 bg-white/95 backdrop-blur-md text-emerald-800 font-bold text-[11px] rounded-xl shadow flex items-center gap-1">
                <User className="w-3 h-3 text-emerald-600" />
                <span>{language === 'hi' ? 'ड्राइवर सहित' : 'Driver Included'}</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 bg-slate-900/80 backdrop-blur-md text-white font-bold text-[11px] rounded-xl shadow">
                {language === 'hi' ? 'सेल्फ-ड्राइव' : 'Self-Drive'}
              </span>
            )}
          </div>

          {/* Location & Distance */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-bold drop-shadow">
            <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-2.5 py-0.5 rounded-lg">
              <MapPin className="w-3.5 h-3.5 text-[#F4C542]" />
              <span className="truncate max-w-[170px]">{tractor.location_village}</span>
            </div>
            {tractor.distance_km !== undefined && (
              <span className="bg-[#12452A]/90 backdrop-blur-md px-2 py-0.5 rounded-lg text-amber-300 text-[11px]">
                ~{tractor.distance_km} km
              </span>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800">
                {tractor.brand}
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                {tractor.brand} {tractor.model}
              </h3>
            </div>
            <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200/60 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-black text-slate-800">{tractor.rating.toFixed(1)}</span>
            </div>
          </div>

          {/* Implements chips */}
          {tractor.implements.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tractor.implements.slice(0, 3).map((imp) => (
                <span
                  key={imp}
                  className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold"
                >
                  {imp}
                </span>
              ))}
              {tractor.implements.length > 3 && (
                <span className="text-[10px] text-slate-400 font-bold self-center">
                  +{tractor.implements.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pricing & One Clear "Select Tractor" Button */}
      <div className="p-4 sm:p-5 pt-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold text-slate-400 block uppercase">
            {language === 'hi' ? 'किराया दर' : 'Rental Rate'}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-[#1F6B3B]">
              {formatCurrency(tractor.hourly_rate)}
            </span>
            <span className="text-xs text-slate-500 font-semibold">{t('tractor.perHour')}</span>
          </div>
        </div>

        <Link
          to={`/book/${tractor.id}`}
          className="py-3 px-5 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
        >
          <span>{t('tractor.selectTractor')}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
