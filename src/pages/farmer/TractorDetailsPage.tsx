import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { StarRating } from '@/components/common/StarRating';
import { EquipmentBadge } from '@/components/tractor/EquipmentBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import {
  Tractor,
  MapPin,
  User,
  Phone,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Gauge,
  Clock,
  ArrowRight,
  ChevronLeft,
  Share2
} from 'lucide-react';

export const TractorDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const tractor = AgritracStore.getTractorById(id || '');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false);

  if (!tractor) {
    return (
      <div className="min-h-screen bg-[#F7FAF5] py-16 px-4 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          {language === 'hi' ? 'ट्रैक्टर नहीं मिला' : 'Tractor Not Found'}
        </h2>
        <p className="text-xs text-slate-500 mb-6">
          {language === 'hi' ? 'यह ट्रैक्टर हटाया जा चुका है या उपलब्ध नहीं है।' : 'The requested listing may have been removed.'}
        </p>
        <Link to="/tractors" className="px-5 py-2.5 bg-[#1F6B3B] text-white font-bold text-xs rounded-xl">
          {t('common.back')}
        </Link>
      </div>
    );
  }

  const reviews = AgritracStore.getReviews(tractor.id);
  const images = tractor.images && tractor.images.length > 0 ? tractor.images : [DEFAULT_TRACTOR_IMAGE];

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-6 sm:py-10 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Back Link */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-emerald-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{t('common.back')}</span>
          </button>

          <span className="text-xs font-semibold text-slate-400">
            ID: #{tractor.id}
          </span>
        </div>

        {/* Top Two Columns: Photos & Summary Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Photos Column (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            {/* Main Active Image */}
            <div className="aspect-16/10 rounded-3xl overflow-hidden bg-slate-900 shadow-lg border border-slate-200 relative">
              <img
                src={images[activeImageIndex] || DEFAULT_TRACTOR_IMAGE}
                alt={`${tractor.brand} ${tractor.model}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                }}
              />
              <div className="absolute top-4 left-4 px-3 py-1 bg-emerald-800/90 text-white text-xs font-extrabold rounded-xl backdrop-blur-md border border-emerald-400/30">
                {tractor.horsepower} {t('tractor.hp')}
              </div>
            </div>

            {/* Thumbnail Row */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImageIndex === idx ? 'border-emerald-600 ring-2 ring-emerald-500/20' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt="thumbnail"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Key Info & Instant Booking Card (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl space-y-6">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-emerald-700 block mb-1">
                {tractor.brand}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {tractor.brand} {tractor.model}
              </h1>

              <div className="flex items-center gap-2 mt-2">
                <StarRating rating={tractor.rating} totalReviews={tractor.total_reviews} size="md" />
                <span className="text-slate-300">•</span>
                <span className="text-xs font-semibold text-slate-500">
                  {tractor.year_of_mfg} Model
                </span>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200/60">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">{language === 'hi' ? 'किराया दर' : 'Rental Rate'}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-[#1F6B3B]">{formatCurrency(tractor.hourly_rate)}</span>
                    <span className="text-xs text-slate-600 font-bold">{t('tractor.perHour')}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-500 font-semibold block">{language === 'hi' ? 'पूरे दिन का किराया' : 'Full Day Rate'}</span>
                  <span className="text-lg font-bold text-slate-800">{formatCurrency(tractor.daily_rate)}</span>
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-emerald-200/40 text-[11px] text-emerald-800 font-medium flex items-center justify-between">
                <span>✓ {language === 'hi' ? 'ऑपरेटर व डीज़ल शामिल' : 'Operator & Diesel Included'}</span>
                <span className="font-bold text-emerald-700">{language === 'hi' ? 'ऑल-इनक्लूसिव दर' : 'All-Inclusive Rate'}</span>
              </div>
            </div>

            {/* Location & Radius */}
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2 font-semibold">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {tractor.location_village}, {tractor.district}, {tractor.state} (PIN: {tractor.pincode})
                </span>
              </div>
              <p className="text-[11px] text-slate-400 pl-6">
                {language === 'hi'
                  ? `मालिक इस गांव से ${tractor.service_radius_km} किमी के दायरे में सेवा प्रदान करते हैं।`
                  : `Owner operates within a ${tractor.service_radius_km} km service radius.`}
              </p>
            </div>

            {/* Direct Booking CTA */}
            <div className="space-y-2">
              <Link
                to={`/book/${tractor.id}`}
                className="w-full py-4 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black text-sm rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              >
                <span>{t('tractor.bookNow')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => setShowContactModal(true)}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-700" />
                <span>{t('tractor.contactOwner')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Technical Specs & Equipment Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Specs & Description (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
              <h2 className="text-lg font-black text-slate-900">
                {t('tractor.specifications')}
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('tractor.hp')}</span>
                  <span className="text-base font-black text-slate-800">{tractor.horsepower} HP</span>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('tractor.year')}</span>
                  <span className="text-base font-black text-slate-800">{tractor.year_of_mfg}</span>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('tractor.regNumber')}</span>
                  <span className="text-base font-black text-slate-800">{tractor.registration_number}</span>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('tractor.serviceRadius')}</span>
                  <span className="text-base font-black text-slate-800">{tractor.service_radius_km} km</span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">
                  {t('tractor.implementsAvailable')}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {tractor.implements.map((imp) => (
                    <EquipmentBadge key={imp} name={imp} />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">
                  {t('tractor.description')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50/60 p-4 rounded-2xl border border-slate-100">
                  {tractor.description}
                </p>
              </div>
            </div>

            {/* Ratings & Reviews */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="text-lg font-black text-slate-900">
                  {t('tractor.reviews')} ({reviews.length})
                </h2>
                <StarRating rating={tractor.rating} totalReviews={tractor.total_reviews} />
              </div>

              {reviews.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  {t('tractor.noReviews')}
                </p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{rev.farmer_name}</span>
                          <span className="text-slate-400">({rev.farmer_village})</span>
                        </div>
                        <span className="text-slate-400 text-[10px]">
                          {formatDate(rev.created_at, language)}
                        </span>
                      </div>
                      <StarRating rating={rev.rating} showCount={false} />
                      <p className="text-slate-700 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Owner Profile Card (1 col) */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider text-slate-400">
                {t('tractor.owner')}
              </h3>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-lg">
                  {tractor.owner_name?.slice(0, 1)}
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">{tractor.owner_name}</h4>
                  <div className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'सत्यापित ट्रैक्टर मालिक' : 'Verified Owner'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1.5">
                <p>📍 {tractor.location_village}, {tractor.district}</p>
                <p>🚜 {tractor.brand} {tractor.model} ({tractor.registration_number})</p>
                <p className="text-slate-400 text-[11px]">
                  {language === 'hi' ? 'AgriTrac पर सदस्य: 2026' : 'Member since 2026'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowContactModal(true)}
                className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 border border-emerald-200"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'मालिक से बात करें' : 'Call Owner'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Owner Contact Dialog */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto">
              <Phone className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-black text-slate-900">
              {tractor.owner_name}
            </h3>

            <p className="text-xs text-slate-500">
              {language === 'hi' ? 'ट्रैक्टर मालिक से सीधे संपर्क करें:' : 'Contact tractor owner directly:'}
            </p>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <span className="text-lg font-black text-slate-900 block tracking-wider">
                {tractor.owner_phone || '+91 98123 45678'}
              </span>
              <span className="text-[11px] text-slate-400 mt-1 block">
                {tractor.location_village}, {tractor.district}
              </span>
            </div>

            <div className="flex gap-2">
              <a
                href={`tel:${tractor.owner_phone || '+919812345678'}`}
                className="flex-1 py-3 bg-[#1F6B3B] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1"
              >
                <Phone className="w-4 h-4" />
                <span>{language === 'hi' ? 'कॉल लगाएं' : 'Direct Call'}</span>
              </a>

              <button
                onClick={() => setShowContactModal(false)}
                className="px-4 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200"
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
