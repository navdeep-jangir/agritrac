import React, { useState, useEffect } from 'react';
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
  PhoneCall,
  Mic,
  X,
  Minus,
  Plus
} from 'lucide-react';
import { convertAreaToHours } from '@/lib/utils';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import { detectUserLocation, getInitialFarmerLocation } from '@/lib/locationService';
import { LocationAutocomplete } from '@/components/common/LocationAutocomplete';
import { TractorCard } from '@/components/tractor/TractorCard';
import { VoiceBookingAssistant } from '@/components/farmer/VoiceBookingAssistant';

export const Home: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Booking Form State (Uber/Rapido style)
  const [location, setLocation] = useState<string>(() => getInitialFarmerLocation(user?.village));
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [bookingMode, setBookingMode] = useState<'now' | 'schedule'>('now');
  const [pricingType, setPricingType] = useState<'hourly' | 'area'>('hourly');
  const [areaUnit, setAreaUnit] = useState<'bigha' | 'acre'>('acre');
  const [areaValue, setAreaValue] = useState<number>(2);
  const [selectedDay, setSelectedDay] = useState<'today' | 'tomorrow' | 'custom'>('today');

  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [customDate, setCustomDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('08:00');
  const [durationHours, setDurationHours] = useState(4);
  const [selectedImplements, setSelectedImplements] = useState<string[]>(['Rotavator']);
  const [showVoiceModal, setShowVoiceModal] = useState(false);

  const nearbyTractors = AgritracStore.getTractors().filter(t => t.status === 'active').slice(0, 3);

  const handleUseMyLocation = async () => {
    setIsDetectingLocation(true);
    const res = await detectUserLocation();
    setLocation(res.location);
    setIsDetectingLocation(false);
  };

  // Auto-detect location on initial load if geolocation permission is already granted
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((status) => {
          if (status.state === 'granted') {
            handleUseMyLocation();
          }
        })
        .catch(() => {});
    }
  }, []);

  const effectiveHours =
    pricingType === 'area' ? convertAreaToHours(areaValue, areaUnit) : durationHours;

  const finalDate =
    bookingMode === 'now'
      ? todayStr
      : selectedDay === 'today'
      ? todayStr
      : selectedDay === 'tomorrow'
      ? tomorrowStr
      : customDate;

  const previewBookingQuery = new URLSearchParams({
    location: location.trim(),
    date: finalDate,
    time: startTime,
    hours: effectiveHours.toString(),
    pricingType,
    areaUnit,
    areaValue: areaValue.toString(),
    implements: selectedImplements.join(','),
  }).toString();

  const handleImplementToggle = (imp: string) => {
    if (selectedImplements.includes(imp)) {
      setSelectedImplements(selectedImplements.filter(i => i !== imp));
    } else {
      setSelectedImplements([...selectedImplements, imp]);
    }
  };

  const handleStartBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      location: location.trim(),
      date: finalDate,
      time: startTime,
      hours: effectiveHours.toString(),
      mode: bookingMode,
      pricingType,
      areaUnit,
      areaValue: areaValue.toString(),
      implements: selectedImplements.join(',')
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
                <span>{t('home.directFromOwner')}</span>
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
            <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,61,36,0.08)] border border-emerald-100 space-y-5">
              {/* Card Header: Village Indicator & Uber-style Booking Mode Pill */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                {/* Current Village Display with Change / GPS button */}
                <div className="flex items-center gap-1.5 text-xs text-slate-700">
                  <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="font-extrabold text-slate-900">{location.split(',')[0]}</span>
                  <span className="text-slate-400">•</span>
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    className="text-emerald-700 hover:text-emerald-800 font-bold hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>{language === 'hi' ? 'मेरा स्थान' : 'Use My Location'}</span>
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setShowVoiceModal(true)}
                    className="px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-[11px] flex items-center gap-1 cursor-pointer transition"
                  >
                    <Mic className="w-3 h-3 text-amber-700" />
                    <span>{language === 'hi' ? 'बोलकर बुक करें' : 'Voice Book'}</span>
                  </button>
                </div>

                {/* Uber-Style Pill Selector: Book Now vs Schedule Later */}
                <div className="inline-flex items-center p-1 bg-[#F3F3F3] rounded-2xl border border-slate-200/80 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setBookingMode('now')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                      bookingMode === 'now'
                        ? 'bg-[#143D24] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-[#F4C542]" />
                    <span>{language === 'hi' ? 'तुरंत चाहिए' : 'Book Now'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingMode('schedule')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                      bookingMode === 'schedule'
                        ? 'bg-[#143D24] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#F4C542]" />
                    <span>{language === 'hi' ? 'शेड्यूल करें' : 'Schedule Later'}</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleStartBooking} className="space-y-4">
                {/* 1. Searchable Location Input Box with Autocomplete & GPS */}
                <div>
                  <label className="text-xs font-black text-slate-800 uppercase tracking-wide block mb-1.5">
                    {language === 'hi' ? 'खेत या गांव का पता' : t('home.locationLabel')}
                  </label>
                  <LocationAutocomplete
                    value={location}
                    onChange={setLocation}
                    onDetectGPS={handleUseMyLocation}
                    isDetecting={isDetectingLocation}
                    placeholder={
                      language === 'hi'
                        ? 'अपना गाँव, कस्बा या जिला लिखें (उदा. Jaipur, Karnal)'
                        : 'Enter your village, town, or city (e.g. Jaipur, Karnal)'
                    }
                    required
                  />
                </div>

                {/* 2. Date Selection (When Schedule Later is active) */}
                {bookingMode === 'schedule' ? (
                  <div>
                    <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                      {t('home.dateLabel')}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedDay('today')}
                        className={`py-2.5 px-3 text-xs font-black rounded-xl border text-center transition-all cursor-pointer ${
                          selectedDay === 'today'
                            ? 'bg-[#143D24] text-white border-[#143D24] shadow-xs'
                            : 'bg-[#F3F3F3] text-slate-700 border-slate-200 hover:bg-slate-200/80'
                        }`}
                      >
                        {t('home.today')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedDay('tomorrow')}
                        className={`py-2.5 px-3 text-xs font-black rounded-xl border text-center transition-all cursor-pointer ${
                          selectedDay === 'tomorrow'
                            ? 'bg-[#143D24] text-white border-[#143D24] shadow-xs'
                            : 'bg-[#F3F3F3] text-slate-700 border-slate-200 hover:bg-slate-200/80'
                        }`}
                      >
                        {t('home.tomorrow')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedDay('custom')}
                        className={`py-2.5 px-3 text-xs font-black rounded-xl border text-center transition-all cursor-pointer ${
                          selectedDay === 'custom'
                            ? 'bg-[#143D24] text-white border-[#143D24] shadow-xs'
                            : 'bg-[#F3F3F3] text-slate-700 border-slate-200 hover:bg-slate-200/80'
                        }`}
                      >
                        {t('home.pickDate')}
                      </button>
                    </div>

                    {selectedDay === 'custom' && (
                      <div className="mt-2">
                        <input
                          type="date"
                          min={todayStr}
                          value={customDate}
                          onChange={(e) => setCustomDate(e.target.value)}
                          className="w-full text-xs font-semibold p-3 bg-[#F3F3F3] border border-slate-200 rounded-xl"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 text-xs text-emerald-900 flex items-center justify-between font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#F4C542] fill-[#F4C542]" />
                      <span>{language === 'hi' ? 'आज तुरंत बुकिंग (अगले 30-45 मिनट में उपलब्ध)' : 'Instant Booking (Available in 30-45 mins)'}</span>
                    </span>
                    <span className="font-mono text-[11px] font-bold bg-white px-2 py-0.5 rounded-lg border border-emerald-200">
                      {todayStr}
                    </span>
                  </div>
                )}

                {/* 3. Time & Duration / Area-Based Booking Option */}
                <div className="space-y-3">
                  {/* Toggle: Hourly vs Area-Based Booking (Bigha / Acre) */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="font-black text-slate-800 uppercase tracking-wide">
                      {language === 'hi' ? 'किराया मापदंड चुनें:' : 'Rental Basis:'}
                    </span>
                    <div className="inline-flex rounded-xl bg-[#F3F3F3] p-0.5 border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setPricingType('hourly')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          pricingType === 'hourly'
                            ? 'bg-[#143D24] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {language === 'hi' ? 'प्रति घंटा (Hourly)' : 'By Hour'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPricingType('area')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          pricingType === 'area'
                            ? 'bg-[#143D24] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {language === 'hi' ? 'खेत का क्षेत्रफल (Acre/बीघा)' : 'By Field Area'}
                      </button>
                    </div>
                  </div>

                  {pricingType === 'hourly' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          <span>{t('home.timeLabel')}</span>
                        </label>
                        <select
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                          className="w-full text-xs font-bold p-3 bg-[#F3F3F3] border border-slate-200 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#143D24]"
                        >
                          {['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '14:00', '16:00'].map((time) => (
                            <option key={time} value={time}>
                              {time} {Number(time.split(':')[0]) < 12 ? 'AM' : 'PM'}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                          {t('home.durationLabel')} ({durationHours} {language === 'hi' ? 'घंटे' : 'hrs'})
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {[1, 2, 4, 6, 8].map((h) => (
                            <button
                              key={h}
                              type="button"
                              onClick={() => setDurationHours(h)}
                              className={`flex-1 min-w-[38px] py-2 text-xs font-black rounded-xl border transition-all cursor-pointer ${
                                durationHours === h
                                  ? 'bg-[#143D24] text-white border-[#143D24] shadow-xs'
                                  : 'bg-[#F3F3F3] text-slate-700 border-slate-200 hover:bg-slate-200/80'
                              }`}
                            >
                              {h}h
                            </button>
                          ))}
                        </div>

                        {/* Custom Hours Stepper & Numeric Input (1 - 24 hrs) */}
                        <div className="mt-2 flex items-center justify-between gap-2 bg-[#F3F3F3] border border-slate-200 rounded-xl px-2.5 py-1.5">
                          <span className="text-[11px] font-bold text-slate-600">
                            {language === 'hi' ? 'कस्टम घंटे:' : 'Custom hrs:'}
                          </span>
                          <div className="flex items-center gap-1.5">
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
                              className="w-12 text-center text-xs font-black bg-white border border-slate-200 rounded-lg py-1 text-slate-900"
                            />
                            <button
                              type="button"
                              aria-label="Increase hours"
                              onClick={() => setDurationHours((h) => Math.min(24, h + 1))}
                              className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Area-Based Selector (Bigha / Acre) */
                    <div className="p-3.5 bg-[#F3F3F3] border border-slate-200 rounded-2xl space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700">
                          {language === 'hi' ? 'खेत का माप:' : 'Field Measurement:'}
                        </span>
                        <div className="flex gap-1 font-bold">
                          <button
                            type="button"
                            onClick={() => setAreaUnit('bigha')}
                            className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer ${
                              areaUnit === 'bigha' ? 'bg-[#143D24] text-white font-black' : 'bg-white text-slate-700'
                            }`}
                          >
                            {language === 'hi' ? 'बीघा (Bigha)' : 'Bigha (बीघा)'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setAreaUnit('acre')}
                            className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer ${
                              areaUnit === 'acre' ? 'bg-[#143D24] text-white font-black' : 'bg-white text-slate-700'
                            }`}
                          >
                            {language === 'hi' ? 'एकड़ (Acre)' : 'Acre (एकड़)'}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 5, 10].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setAreaValue(val)}
                            className={`py-2 px-1.5 text-xs font-black rounded-xl border transition-all cursor-pointer ${
                              areaValue === val
                                ? 'bg-[#143D24] text-white border-[#143D24] shadow-xs'
                                : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {val} {areaUnit === 'acre' ? (language === 'hi' ? 'एकड़' : 'Ac') : (language === 'hi' ? 'बीघा' : 'Bg')}
                          </button>
                        ))}
                      </div>

                      {/* Custom Area Stepper & Numeric Input (1 - 50) */}
                      <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
                        <span className="text-[11px] font-bold text-slate-600">
                          {language === 'hi'
                            ? `कस्टम ${areaUnit === 'acre' ? 'एकड़' : 'बीघा'} (1-50):`
                            : `Custom ${areaUnit === 'acre' ? 'Acres' : 'Bigha'} (1-50):`}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label="Decrease area"
                            onClick={() => setAreaValue((v) => Math.max(1, v - 1))}
                            className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer"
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
                            className="w-12 text-center text-xs font-black bg-slate-50 border border-slate-200 rounded-lg py-1 text-slate-900"
                          />
                          <button
                            type="button"
                            aria-label="Increase area"
                            onClick={() => setAreaValue((v) => Math.min(50, v + 1))}
                            className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-500 font-medium">
                        {language === 'hi'
                          ? `1 एकड़ ≈ 1.6 बीघा • अनुमानित कार्य समय: ~${effectiveHours} घंटे`
                          : `1 Acre ≈ 1.6 Bigha • Estimated work time: ~${effectiveHours} hours`}
                      </p>
                    </div>
                  )}
                </div>

                {/* 4. Implements / Attachments Selection (Kheti ke Auzaar) */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-black text-slate-800 uppercase tracking-wide">
                      {language === 'hi' ? 'आवश्यक कृषि उपकरण (इम्प्लीमेंट्स):' : 'Select Farm Implements:'}
                    </label>
                    <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded-full">
                      {language === 'hi' ? 'पारदर्शी दरें' : 'Standard Rates'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'Rotavator', labelHi: 'रोटावेटर', labelEn: 'Rotavator', rate: '+₹250/hr' },
                      { id: 'Cultivator', labelHi: 'कल्टीवेटर / टिलर', labelEn: 'Cultivator / Tiller', rate: '+₹150/hr' },
                      { id: 'Trolley', labelHi: 'ट्रॉली (ट्राली)', labelEn: 'Trolley', rate: '+₹200/hr' },
                      { id: 'Seed Drill', labelHi: 'सीड ड्रिल / लेवलर', labelEn: 'Seed Drill / Leveller', rate: '+₹200/hr' },
                    ].map((imp) => {
                      const isSelected = selectedImplements.includes(imp.id);
                      return (
                        <button
                          key={imp.id}
                          type="button"
                          onClick={() => handleImplementToggle(imp.id)}
                          className={`p-2.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20'
                              : 'bg-[#F3F3F3] border-slate-200/80 hover:bg-slate-200/70'
                          }`}
                        >
                          <div>
                            <span className="text-xs font-black text-slate-900 block leading-tight">
                              {language === 'hi' ? imp.labelHi : imp.labelEn}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-700">
                              {imp.rate}
                            </span>
                          </div>
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              isSelected ? 'bg-emerald-700 text-white' : 'border border-slate-400'
                            }`}
                          >
                            {isSelected ? '✓' : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Prominent Green Book Tractor Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-4 px-6 bg-[#143D24] hover:bg-[#0e2c1a] text-white font-black text-base rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group cursor-pointer"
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
                  <span>{t('home.trustBadges.verified')}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Banknote className="w-3.5 h-3.5 text-[#1F6B3B]" />
                  <span>{t('home.trustBadges.cashOption')}</span>
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1F6B3B]" />
                  <span>{t('home.trustBadges.transparent')}</span>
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
                  {t('home.topBrandsBadge')}
                </div>
                <h3 className="text-xl font-black leading-tight">
                  {t('home.modernMachines')}
                </h3>
                <p className="text-xs text-slate-200">
                  {t('home.implementsDesc')}
                </p>
              </div>
            </div>

            {/* Quick floating helpline badge */}
            <div className="mt-4 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-[#1F6B3B]" />
                <span className="font-bold text-slate-800">
                  {t('home.bookOverPhone')}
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
              {t('home.noComplicatedProcess')}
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
            <TractorCard
              key={tractor.id}
              tractor={tractor}
              durationHours={effectiveHours}
              selectedImplements={selectedImplements}
              pricingType={pricingType}
              areaValue={areaValue}
              areaUnit={areaUnit}
              bookingQuery={previewBookingQuery}
            />
          ))}
        </div>
      </section>

      {/* 4. Simple Owner Banner */}
      <section className="px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="bg-gradient-to-r from-amber-800 to-amber-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-xs font-black uppercase text-amber-300 tracking-wider">
              {t('home.forOwners')}
            </span>
            <h3 className="text-xl sm:text-2xl font-black">
              {t('home.ownerBannerTitle')}
            </h3>
            <p className="text-xs sm:text-sm text-amber-100">
              {t('home.ownerBannerDesc')}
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

      {/* AI Voice Booking Assistant Modal */}
      {showVoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="relative max-w-3xl w-full my-8 animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setShowVoiceModal(false)}
              aria-label="Close voice assistant"
              className="absolute -top-3 -right-3 z-20 w-9 h-9 rounded-full bg-white text-slate-900 shadow-lg flex items-center justify-center hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <VoiceBookingAssistant />
          </div>
        </div>
      )}
    </div>
  );
};
