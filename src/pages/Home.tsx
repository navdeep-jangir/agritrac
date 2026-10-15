import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { AgritracStore } from '@/lib/store';
import {
  MapPin,
  Calendar,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Tractor,
  Banknote,
  Users,
  Navigation,
  Sparkles,
  PhoneCall
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';

export const Home: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Booking Form State (Uber/Rapido style)
  const [location, setLocation] = useState(user?.village || 'रामपुर (Rampur)');
  const [selectedDay, setSelectedDay] = useState<'today' | 'tomorrow' | 'custom'>('today');

  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [customDate, setCustomDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('08:00');
  const [durationHours, setDurationHours] = useState(4);

  const nearbyTractors = AgritracStore.getTractors().slice(0, 3);

  const handleUseMyLocation = () => {
    setLocation('रामपुर (Rampur, Karnal)');
  };

  const handleStartBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const finalDate = selectedDay === 'today' ? todayStr : selectedDay === 'tomorrow' ? tomorrowStr : customDate;
    const params = new URLSearchParams({
      location: location.trim(),
      date: finalDate,
      time: startTime,
      hours: durationHours.toString()
    });
    navigate(`/tractors?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] pb-24 lg:pb-16">
      {/* 1. Hero & Uber-style Booking Module */}
      <section className="relative pt-6 sm:pt-10 pb-12 sm:pb-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Heading & Uber-Style Booking Sheet (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2 text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/90 text-emerald-800 text-xs font-bold border border-emerald-200">
                <Sparkles className="w-3.5 h-3.5 text-[#F4C542] fill-[#F4C542]" />
                <span>{language === 'hi' ? 'सीधा मालिक से — कोई कमीशन नहीं' : 'Direct from Owner — Zero Middlemen'}</span>
              </div>

              {/* Welcoming Headline */}
              <h1 className="text-3xl sm:text-5xl font-black text-[#12452A] tracking-tight leading-[1.15]">
                {t('home.heroTitle')}
              </h1>

              {/* Short Supporting Sentence */}
              <p className="text-sm sm:text-base text-slate-600 font-medium max-w-xl mx-auto lg:mx-0">
                {t('home.heroSubtitle')}
              </p>
            </div>

            {/* The Uber-Style Booking Card */}
            <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-[0_10px_35px_rgba(31,107,59,0.08)] border border-emerald-100 space-y-5">
              <form onSubmit={handleStartBooking} className="space-y-4">
                {/* 1. Location Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-black text-slate-800 uppercase tracking-wide">
                      {t('home.locationLabel')}
                    </label>
                    <button
                      type="button"
                      onClick={handleUseMyLocation}
                      className="text-[11px] font-bold text-[#1F6B3B] hover:text-[#12452A] flex items-center gap-1 transition-colors"
                    >
                      <Navigation className="w-3 h-3 text-[#1F6B3B]" />
                      <span>{t('home.useMyLocation')}</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2.5 p-3.5 bg-slate-50 border border-slate-200/90 rounded-2xl focus-within:ring-2 focus-within:ring-[#1F6B3B] focus-within:bg-white transition-all">
                    <MapPin className="w-5 h-5 text-[#1F6B3B] shrink-0" />
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder={t('home.locationPlaceholder')}
                      className="w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* 2. Date Selection (Today / Tomorrow / Pick Date) */}
                <div>
                  <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                    {t('home.dateLabel')}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDay('today')}
                      className={`py-2.5 px-3 text-xs font-black rounded-xl border text-center transition-all ${
                        selectedDay === 'today'
                          ? 'bg-[#1F6B3B] text-white border-[#1F6B3B] shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t('home.today')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDay('tomorrow')}
                      className={`py-2.5 px-3 text-xs font-black rounded-xl border text-center transition-all ${
                        selectedDay === 'tomorrow'
                          ? 'bg-[#1F6B3B] text-white border-[#1F6B3B] shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t('home.tomorrow')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDay('custom')}
                      className={`py-2.5 px-3 text-xs font-black rounded-xl border text-center transition-all ${
                        selectedDay === 'custom'
                          ? 'bg-[#1F6B3B] text-white border-[#1F6B3B] shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {language === 'hi' ? 'अन्य तारीख' : 'Pick Date'}
                    </button>
                  </div>

                  {selectedDay === 'custom' && (
                    <div className="mt-2">
                      <input
                        type="date"
                        min={todayStr}
                        value={customDate}
                        onChange={(e) => setCustomDate(e.target.value)}
                        className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                  )}
                </div>

                {/* 3. Time & Duration Chips */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{t('home.timeLabel')}</span>
                    </label>
                    <select
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1F6B3B]"
                    >
                      {['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '14:00', '16:00'].map((time) => (
                        <option key={time} value={time}>
                          {time} {Number(time.split(':')[0]) < 12 ? (language === 'hi' ? 'सुबह' : 'AM') : (language === 'hi' ? 'दोपहर/शाम' : 'PM')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                      {t('home.durationLabel')}
                    </label>
                    <div className="flex gap-1.5">
                      {[2, 4, 6, 8].map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setDurationHours(h)}
                          className={`flex-1 py-2.5 text-xs font-black rounded-xl border transition-all ${
                            durationHours === h
                              ? 'bg-[#12452A] text-white border-[#12452A]'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {h}h
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Prominent Green Book Tractor Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-4 px-6 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black text-base rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
                  >
                    <Tractor className="w-5 h-5 text-[#F4C542]" />
                    <span>{t('home.bookTractorBtn')}</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </form>

              {/* Fast Trust Pillars */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600 font-bold">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1F6B3B]" />
                  <span>{language === 'hi' ? 'सत्यापित ट्रैक्टर' : 'Verified Tractors'}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Banknote className="w-3.5 h-3.5 text-[#1F6B3B]" />
                  <span>{language === 'hi' ? 'काम बाद नकद' : 'Cash on Work'}</span>
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1F6B3B]" />
                  <span>{language === 'hi' ? 'कोई गुप्त शुल्क नहीं' : 'Zero Hidden Fees'}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Tractor Card / Hero Illustration (5 cols) */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-900 aspect-4/3 group">
              <img
                src="/images/tractors/hero-ploughing-tractor.jpg"
                alt="AgriTrac Tractor Ploughing Field"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-1">
                <div className="inline-block px-2.5 py-1 rounded-lg bg-[#F4C542] text-slate-950 text-[11px] font-black uppercase tracking-wider mb-1">
                  {language === 'hi' ? 'महिंद्रा • स्वराज • जॉन डियर' : 'Mahindra • Swaraj • John Deere'}
                </div>
                <h3 className="text-xl font-black leading-tight">
                  {language === 'hi' ? '40 से 55 HP के आधुनिक ट्रैक्टर' : '40 to 55 HP Modern Machines'}
                </h3>
                <p className="text-xs text-slate-200">
                  {language === 'hi' ? 'रोटावेटर, कल्टीवेटर और लेजर लेवलर के साथ उपलब्ध' : 'Available with Rotavator, Cultivator & Leveller'}
                </p>
              </div>
            </div>

            {/* Quick floating helpline badge */}
            <div className="mt-4 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-[#1F6B3B]" />
                <span className="font-bold text-slate-800">
                  {language === 'hi' ? 'फोन पर बुक करने के लिए:' : 'Book over phone:'}
                </span>
              </div>
              <a href="tel:18008892474" className="font-black text-[#1F6B3B] hover:underline">
                1800-889-AGRI (Toll-Free)
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Three Simple Steps (Uber Style) */}
      <section className="py-12 bg-white border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('home.threeSteps.title')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
              {language === 'hi' ? 'कोई जटिल प्रक्रिया नहीं — सीधे खेत पर ट्रैक्टर मंगवाएं' : 'No complicated process — get a tractor to your farm in seconds'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="bg-[#F7FAF5] p-6 rounded-3xl border border-slate-200/80 space-y-3 relative">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#1F6B3B] flex items-center justify-center font-black text-lg">
                1
              </div>
              <h3 className="font-black text-base text-slate-900">
                {t('home.threeSteps.step1')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                {t('home.threeSteps.step1Desc')}
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#F7FAF5] p-6 rounded-3xl border border-slate-200/80 space-y-3 relative">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center font-black text-lg">
                2
              </div>
              <h3 className="font-black text-base text-slate-900">
                {t('home.threeSteps.step2')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                {t('home.threeSteps.step2Desc')}
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#F7FAF5] p-6 rounded-3xl border border-slate-200/80 space-y-3 relative">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-900 flex items-center justify-center font-black text-lg">
                3
              </div>
              <h3 className="font-black text-base text-slate-900">
                {t('home.threeSteps.step3')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                {t('home.threeSteps.step3Desc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Nearby Available Tractors Preview (Uber Ride Chooser Style) */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('home.nearbyTractorsTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              {t('home.nearbySubtitle')}
            </p>
          </div>
          <Link
            to="/tractors"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#1F6B3B] hover:text-[#12452A]"
          >
            <span>{t('home.viewAll')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {nearbyTractors.map((tractor) => (
            <div
              key={tractor.id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="aspect-16/10 bg-slate-100 overflow-hidden relative">
                  <img
                    src={tractor.images[0] || DEFAULT_TRACTOR_IMAGE}
                    alt={tractor.model}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 bg-emerald-800/90 backdrop-blur-md text-white font-extrabold text-[11px] rounded-xl shadow">
                    {tractor.horsepower} HP
                  </div>
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/60 backdrop-blur-md text-white text-[11px] font-semibold rounded-lg flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#F4C542]" />
                    <span>~{tractor.distance_km || 4} km ({tractor.location_village})</span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        {tractor.brand}
                      </span>
                      <h3 className="font-black text-base text-slate-900 leading-tight">
                        {tractor.brand} {tractor.model}
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {tractor.has_driver ? (language === 'hi' ? 'ड्राइवर सहित' : 'With Driver') : 'Self-Drive'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-1">
                    उपकरण: {tractor.implements.slice(0, 3).join(', ')}
                  </p>
                </div>
              </div>

              {/* Price & One-click Select Tractor Button */}
              <div className="p-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">{language === 'hi' ? 'किराया' : 'Rate'}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-black text-[#1F6B3B]">{formatCurrency(tractor.hourly_rate)}</span>
                    <span className="text-[11px] text-slate-500">/hr</span>
                  </div>
                </div>

                <Link
                  to={`/book/${tractor.id}`}
                  className="py-2.5 px-4 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1"
                >
                  <span>{language === 'hi' ? 'यह चुनें' : 'Select'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Simple Owner Banner */}
      <section className="px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="bg-gradient-to-r from-amber-800 to-amber-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-xs font-black uppercase text-amber-300 tracking-wider">
              {language === 'hi' ? 'ट्रैक्टर मालिकों के लिए' : 'For Tractor Owners'}
            </span>
            <h3 className="text-xl sm:text-2xl font-black">
              {language === 'hi' ? 'क्या आपके पास ट्रैक्टर है? AgriTrac से कमाएं' : 'Own a tractor? Earn up to ₹45,000/month'}
            </h3>
            <p className="text-xs sm:text-sm text-amber-100">
              {language === 'hi' ? 'मुफ़्त रजिस्ट्रेशन करें और सीधे किसानों से बुकिंग प्राप्त करें।' : 'Free listing with instant alerts and direct farmer payments.'}
            </p>
          </div>

          <Link
            to="/auth/owner"
            className="py-3 px-6 bg-white hover:bg-amber-50 text-slate-950 font-black rounded-2xl text-xs sm:text-sm shadow-md transition-all shrink-0"
          >
            {t('home.listTractorBtn')}
          </Link>
        </div>
      </section>
    </div>
  );
};
