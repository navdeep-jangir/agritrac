import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { PriceBreakdown } from '@/components/booking/PriceBreakdown';
import { EquipmentBadge } from '@/components/tractor/EquipmentBadge';
import { calculateBookingPrice, convertAreaToHours } from '@/lib/utils';
import { getInitialFarmerLocation, isPlaceholderLocation, resolveCoordsFromLocationName, getLocalTractorCoords } from '@/lib/locationService';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import { PaymentMethod } from '@/types/database';
import {
  Calendar,
  Clock,
  MapPin,
  FileText,
  Banknote,
  QrCode,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  Tractor,
  Star,
  CheckCircle2,
  Navigation,
  Minus,
  Plus
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { FarmerSuspensionBanner } from '@/components/common/FarmerSuspensionBanner';

export const BookingCheckoutPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const tractor = AgritracStore.getTractorById(id || '');

  // Default dates
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  const dayAfter = new Date();
  dayAfter.setDate(dayAfter.getDate() + 2);
  const dayAfterStr = dayAfter.toISOString().split('T')[0];

  // Initialize from searchParams if present, or sensible defaults
  const paramDate = searchParams.get('date');
  const paramTime = searchParams.get('time');
  const paramHours = Number(searchParams.get('hours'));
  const paramLocation = searchParams.get('location');
  const paramImplements = searchParams.get('implement') || searchParams.get('implements') || '';
  const paramPricingType = (searchParams.get('pricingType') as 'hourly' | 'area') || 'hourly';
  const paramAreaUnit = (searchParams.get('areaUnit') as 'bigha' | 'acre') || 'bigha';
  const paramAreaValue = Number(searchParams.get('areaValue')) || 2;

  const [workDate, setWorkDate] = useState<string>(
    paramDate && paramDate >= today ? paramDate : tomorrowStr
  );
  const [startTime, setStartTime] = useState<string>(paramTime || '08:00');
  const [pricingType, setPricingType] = useState<'hourly' | 'area'>(paramPricingType);
  const [areaUnit, setAreaUnit] = useState<'bigha' | 'acre'>(paramAreaUnit);
  const [areaValue, setAreaValue] = useState<number>(Math.max(1, Math.min(50, paramAreaValue)));
  const [durationHours, setDurationHours] = useState<number>(
    paramHours && paramHours > 0
      ? Math.max(1, Math.min(24, paramHours))
      : paramPricingType === 'area'
      ? convertAreaToHours(paramAreaValue, paramAreaUnit)
      : 4
  );
  // Uber-style all-inclusive pricing: operator & diesel included by default
  const [selectedImplements, setSelectedImplements] = useState<string[]>(() => {
    if (!tractor) return [];
    if (paramImplements) {
      const requested = paramImplements.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      const matched = tractor.implements.filter((imp) =>
        requested.some((req) => imp.toLowerCase().includes(req) || req.includes(imp.toLowerCase()))
      );
      if (matched.length > 0) return matched;
    }
    return tractor.implements.slice(0, 1);
  });
  const [workLocation, setWorkLocation] = useState<string>(() => {
    if (paramLocation && !isPlaceholderLocation(paramLocation)) return paramLocation;
    return `${getInitialFarmerLocation(user?.village)}, प्लॉट नंबर 2`;
  });
  const [farmerNotes, setFarmerNotes] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Real-time calculation of transparent price
  const pricing = useMemo(() => {
    if (!tractor) {
      return {
        baseRental: 0,
        driverCharges: 0,
        equipmentCharges: 0,
        serviceFee: 80,
        total: 0,
      };
    }
    return calculateBookingPrice({
      hourlyRate: tractor.hourly_rate,
      durationHours,
      withDriver: true,
      driverHourlyRate: 0,
      selectedImplements,
    });
  }, [tractor, durationHours, selectedImplements]);

  if (!tractor) {
    return (
      <div className="min-h-screen bg-[#F7FAF5] py-16 px-4 text-center">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-4">
          <Tractor className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          {language === 'hi' ? 'ट्रैक्टर नहीं मिला' : 'Tractor Not Found'}
        </h2>
        <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto">
          {language === 'hi'
            ? 'यह ट्रैक्टर उपलब्ध नहीं है या हटा दिया गया है। कृपया कोई अन्य ट्रैक्टर चुनें।'
            : 'This tractor is no longer available. Please select another tractor.'}
        </p>
        <Link
          to="/tractors"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-bold text-xs rounded-2xl shadow transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{language === 'hi' ? 'अन्य ट्रैक्टर देखें' : 'View Available Tractors'}</span>
        </Link>
      </div>
    );
  }

  const handleImplementToggle = (imp: string) => {
    if (selectedImplements.includes(imp)) {
      setSelectedImplements(selectedImplements.filter((i) => i !== imp));
    } else {
      setSelectedImplements([...selectedImplements, imp]);
    }
  };

  const handleUseLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          setWorkLocation(language === 'hi' ? 'मेरा वर्तमान खेत स्थान (GPS पिन)' : 'Current Field Location (GPS Pin)');
        },
        () => {
          setWorkLocation(user ? `${user.village}, प्लॉट 2` : 'रामपुर गांव, प्लॉट 2');
        }
      );
    }
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    if (user?.is_suspended) {
      setErrorMessage(
        language === 'hi'
          ? 'आपका खाता लगातार 5 रद्दीकरण के कारण निलंबित है। कृपया पहले खाता पुनः सक्रिय करें।'
          : 'Your account has been suspended due to 5 consecutive ride cancellations. Please reactivate your account first.'
      );
      setIsSubmitting(false);
      return;
    }

    if (!workLocation.trim()) {
      setErrorMessage(
        language === 'hi' ? 'कृपया अपने खेत या गांव का पता दर्ज करें।' : 'Please enter your field or village location.'
      );
      setIsSubmitting(false);
      return;
    }

    const farmerId = user?.id || 'user-farmer-1';
    const farmerName = user?.full_name || (language === 'hi' ? 'रमेश कुमार' : 'Ramesh Kumar');
    const farmerPhone = user?.phone || '+91 98765 43210';
    const farmerVillage = user?.village || (language === 'hi' ? 'रामपुर' : 'Rampur');

    const farmerCoords = resolveCoordsFromLocationName(workLocation);
    const tractorCoords = getLocalTractorCoords(farmerCoords, tractor.distance_km || 4.2, tractor.id);

    const result = AgritracStore.createBooking({
      farmer_id: farmerId,
      farmer_name: farmerName,
      farmer_phone: farmerPhone,
      farmer_village: farmerVillage,
      tractor_id: tractor.id,
      tractor: tractor,
      work_date: workDate,
      start_time: startTime,
      duration_hours: durationHours,
      rental_mode: 'with_driver_diesel',
      with_driver: true,
      pricing_type: pricingType,
      area_unit: pricingType === 'area' ? areaUnit : undefined,
      area_value: pricingType === 'area' ? areaValue : undefined,
      implements_requested: selectedImplements,
      base_rental_amount: pricing.baseRental,
      driver_charges: 0,
      equipment_charges: pricing.equipmentCharges,
      service_fee: pricing.serviceFee,
      total_amount: pricing.total,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'upi' ? 'paid' : 'pending',
      status: 'pending',
      farmer_notes: farmerNotes,
      work_location: workLocation,
      farmer_coords: farmerCoords,
      tractor_coords: tractorCoords,
    });

    if (!result.success || !result.booking) {
      setErrorMessage(result.error || t('booking.overlapError'));
      setIsSubmitting(false);
      return;
    }

    // Success celebration confetti
    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignore if confetti fails
    }

    navigate(`/booking/${result.booking.id}/track?justBooked=true`);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-6 px-4 sm:px-6 lg:px-8 pb-32 lg:pb-16 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Ride Confirmation Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-800 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-emerald-700" />
            <span>{t('common.back')}</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold text-emerald-800 bg-emerald-100/90 px-3 py-1 rounded-full flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>{language === 'hi' ? 'स्टेप 3: बुकिंग पक्की करें' : 'Step 3: Confirm Booking'}</span>
            </span>
          </div>
        </div>

        {/* Account Suspension Banner if Farmer is Suspended */}
        <FarmerSuspensionBanner onReactivated={() => setErrorMessage(null)} />

        {/* Selected Tractor Ride Card (Uber-style) */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200/80 shadow-xs">
              <img
                src={
                  (tractor.images && tractor.images[0]) || DEFAULT_TRACTOR_IMAGE
                }
                alt={tractor.model}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                }}
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {tractor.brand}
                </span>
                <span className="text-[11px] font-extrabold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md">
                  {tractor.horsepower} HP
                </span>
                <span className="text-[11px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-700" />
                  <span>{language === 'hi' ? '✓ RC सत्यापित' : '✓ RC Verified'}</span>
                </span>
                {tractor.registration_number && (
                  <span className="text-[11px] font-mono font-bold text-slate-700 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded-md tracking-wider">
                    {tractor.registration_number}
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                {tractor.brand} {tractor.model}
              </h2>
              <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                <span>{language === 'hi' ? 'मालिक:' : 'Owner:'} <strong className="text-slate-700">{tractor.owner_name}</strong></span>
                <span>•</span>
                <span>📍 {tractor.location_village || tractor.district}</span>
                <span>•</span>
                <span className="inline-flex items-center text-amber-600 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-0.5" />
                  {tractor.rating > 0 ? tractor.rating.toFixed(1) : '4.9'}
                </span>
              </p>
            </div>
          </div>

          <div className="sm:text-right pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex sm:flex-col justify-between items-center sm:items-end">
            <span className="text-[11px] font-semibold text-slate-400">
              {language === 'hi' ? 'मूल दर' : 'Base Rate'}
            </span>
            <div className="text-lg sm:text-2xl font-black text-emerald-800">
              ₹{tractor.hourly_rate}
              <span className="text-xs font-bold text-slate-500"> / {language === 'hi' ? 'घंटा' : 'hr'}</span>
            </div>
          </div>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-4 bg-red-50 border-2 border-red-200 rounded-2xl flex items-start gap-3 text-red-900 text-xs sm:text-sm animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-black">{language === 'hi' ? 'बुकिंग में बाधा:' : 'Booking Conflict:'}</p>
              <p className="mt-0.5 font-medium">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Booking Form Card */}
        <form onSubmit={handleBookingSubmit} className="space-y-6">
          {/* Section 1: Schedule & Location */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-sm space-y-5">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Calendar className="w-5 h-5 text-emerald-700" />
              <span>{language === 'hi' ? 'खेत और काम का समय' : 'Field Schedule & Location'}</span>
            </h3>

            {/* Field Location with shortcut */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-700" />
                  <span>{t('booking.workLocation')}</span>
                </label>
                <button
                  type="button"
                  onClick={handleUseLocation}
                  className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                >
                  <Navigation className="w-3 h-3" />
                  <span>{language === 'hi' ? 'वर्तमान स्थान भरें' : 'Use Current Location'}</span>
                </button>
              </div>
              <input
                type="text"
                required
                value={workLocation}
                onChange={(e) => setWorkLocation(e.target.value)}
                placeholder={t('booking.workLocationPlaceholder')}
                className="w-full text-xs sm:text-sm font-semibold p-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-600 focus:bg-white focus:outline-none text-slate-900 transition-all"
              />
            </div>

            {/* Quick Date Selector Pills */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                {t('booking.date')}
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setWorkDate(today)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                    workDate === today
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {language === 'hi' ? 'आज (Today)' : 'Today'}
                </button>
                <button
                  type="button"
                  onClick={() => setWorkDate(tomorrowStr)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                    workDate === tomorrowStr
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {language === 'hi' ? 'कल (Tomorrow)' : 'Tomorrow'}
                </button>
                <button
                  type="button"
                  onClick={() => setWorkDate(dayAfterStr)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                    workDate === dayAfterStr
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {language === 'hi' ? 'परसों (Day 3)' : 'Day After'}
                </button>
                <div className="col-span-3 sm:col-span-1">
                  <input
                    type="date"
                    required
                    value={workDate}
                    min={today}
                    onChange={(e) => setWorkDate(e.target.value)}
                    className="w-full text-xs font-bold py-2.5 px-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Time & Duration Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-700" />
                  <span>{t('booking.time')}</span>
                </label>
                <select
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full text-xs sm:text-sm font-bold p-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                >
                  <option value="06:00">06:00 AM (सुबह 6:00 बजे)</option>
                  <option value="07:00">07:00 AM (सुबह 7:00 बजे)</option>
                  <option value="08:00">08:00 AM (सुबह 8:00 बजे - उत्तम)</option>
                  <option value="09:00">09:00 AM (सुबह 9:00 बजे)</option>
                  <option value="10:00">10:00 AM (सुबह 10:00 बजे)</option>
                  <option value="14:00">02:00 PM (दोपहर 2:00 बजे)</option>
                  <option value="16:00">04:00 PM (शाम 4:00 बजे)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    {t('booking.duration')} ({durationHours} {language === 'hi' ? 'घंटे' : 'hours'})
                  </label>
                  <button
                    type="button"
                    onClick={() => setPricingType(pricingType === 'hourly' ? 'area' : 'hourly')}
                    className="text-[11px] font-black text-emerald-700 hover:underline cursor-pointer"
                  >
                    {pricingType === 'hourly'
                      ? language === 'hi'
                        ? 'बीघा / एकड़ से चुनें'
                        : 'Switch to Bigha/Acre'
                      : language === 'hi'
                      ? 'घंटे के अनुसार चुनें'
                      : 'Switch to Hourly'}
                  </button>
                </div>

                {pricingType === 'area' && (
                  <div className="mb-2.5 p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAreaUnit('bigha');
                          setDurationHours(convertAreaToHours(areaValue, 'bigha'));
                        }}
                        className={`px-2 py-0.5 rounded-lg font-black cursor-pointer ${
                          areaUnit === 'bigha' ? 'bg-[#143D24] text-white' : 'bg-white text-slate-700'
                        }`}
                      >
                        {language === 'hi' ? 'बीघा' : 'Bigha'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAreaUnit('acre');
                          setDurationHours(convertAreaToHours(areaValue, 'acre'));
                        }}
                        className={`px-2 py-0.5 rounded-lg font-black cursor-pointer ${
                          areaUnit === 'acre' ? 'bg-[#143D24] text-white' : 'bg-white text-slate-700'
                        }`}
                      >
                        {language === 'hi' ? 'एकड़' : 'Acre'}
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.max(1, areaValue - 1);
                          setAreaValue(next);
                          setDurationHours(convertAreaToHours(next, areaUnit));
                        }}
                        className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={areaValue}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (!isNaN(val)) {
                            const next = Math.max(1, Math.min(50, val));
                            setAreaValue(next);
                            setDurationHours(convertAreaToHours(next, areaUnit));
                          }
                        }}
                        className="w-11 text-center font-black bg-white border border-slate-200 rounded-lg py-0.5"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.min(50, areaValue + 1);
                          setAreaValue(next);
                          setDurationHours(convertAreaToHours(next, areaUnit));
                        }}
                        className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 4, 6, 8].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setDurationHours(h)}
                      className={`py-2.5 text-xs font-black rounded-xl border transition-all cursor-pointer ${
                        durationHours === h
                          ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {h}h
                    </button>
                  ))}
                </div>

                {/* Custom Hours Stepper (1 - 24 hrs) */}
                <div className="mt-2 flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                  <span className="text-[11px] font-bold text-slate-600">
                    {language === 'hi' ? 'कस्टम घंटे (1-24):' : 'Custom Hours (1-24):'}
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
          </div>

          {/* Section 2: Implements Options */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-sm space-y-6">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Tractor className="w-5 h-5 text-emerald-700" />
              <span>{language === 'hi' ? 'कृषि उपकरण एवं निर्देश' : 'Implements & Attachments'}</span>
            </h3>

            {/* All-Inclusive Operator & Diesel Notice */}
            <div>
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-center gap-3">
                <span className="text-xl shrink-0">👨‍🌾</span>
                <div>
                  <span className="block text-xs font-extrabold text-emerald-950">
                    {language === 'hi' ? 'ऑपरेटर व डीज़ल शामिल (ऑल-इनक्लूसिव किराया)' : 'Operator & Diesel Included (All-Inclusive Rate)'}
                  </span>
                  <p className="text-[11px] text-emerald-800/80">
                    {language === 'hi'
                      ? 'ट्रैक्टर के प्रति घंटा किराये में अनुभवी ड्राइवर पहले से शामिल है। कोई अतिरिक्त ड्राइवर शुल्क नहीं।'
                      : 'Experienced tractor operator is included in the base hourly rate with zero extra driver surcharge.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Implements Multi-Select with live hourly rates */}
            {tractor.implements.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <label className="text-xs font-bold text-slate-800 block">
                      {t('booking.selectEquipment')}
                    </label>
                    <span className="text-[11px] text-slate-500">
                      {language === 'hi'
                        ? 'यंत्रों का किराया घंटे के अनुसार पारदर्शी रूप से जुड़ेगा'
                        : 'Attachments charged dynamically per hour with full transparency'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {tractor.implements.map((imp) => (
                    <EquipmentBadge
                      key={imp}
                      name={imp}
                      selectable
                      selected={selectedImplements.includes(imp)}
                      onClick={() => handleImplementToggle(imp)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Farmer Notes */}
            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-700" />
                <span>{t('booking.notes')}</span>
              </label>
              <input
                type="text"
                value={farmerNotes}
                onChange={(e) => setFarmerNotes(e.target.value)}
                placeholder={t('booking.notesPlaceholder')}
                className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 3: Transparent Price Breakdown (Uber Style) */}
          <PriceBreakdown
            baseRental={pricing.baseRental}
            driverCharges={pricing.driverCharges}
            equipmentCharges={pricing.equipmentCharges}
            serviceFee={pricing.serviceFee}
            total={pricing.total}
            durationHours={durationHours}
            hourlyRate={tractor.hourly_rate}
            selectedImplementsCount={selectedImplements.length}
          />

          {/* Section 4: Payment Method (Rapido/Uber Cash on Completion Default) */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-emerald-700" />
                <span>{t('booking.paymentMethod')}</span>
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                {language === 'hi' ? 'काम के बाद भुगतान' : 'Pay After Work'}
              </span>
            </h3>

            <div className="space-y-3">
              {/* Option 1: Cash on Completion (Rural friendly, primary) */}
              <div
                onClick={() => setPaymentMethod('cash')}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                  paymentMethod === 'cash'
                    ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20 shadow-xs'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 mt-0.5 shrink-0">
                  <Banknote className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-sm text-slate-900">
                      {t('booking.payCash')}
                    </h4>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-200/60 px-2 py-0.5 rounded-md">
                      {language === 'hi' ? 'अनुशंसित (Default)' : 'Recommended'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {t('booking.payCashDesc')}
                  </p>
                </div>
              </div>

              {/* Option 2: Instant UPI */}
              <div
                onClick={() => setPaymentMethod('upi')}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                  paymentMethod === 'upi'
                    ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20 shadow-xs'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 mt-0.5 shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h4 className="font-extrabold text-sm text-slate-900">
                    {t('booking.payUPI')}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {t('booking.payUPIDesc')}
                  </p>
                </div>
              </div>
            </div>

            {/* Confidence & Trust Notice */}
            <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex items-center gap-2.5 text-xs text-emerald-900 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                {language === 'hi'
                  ? 'ट्रैक्टर के खेत पर पहुंचने से पहले कभी भी मुफ़्त रद्द करें। कोई अग्रिम शुल्क नहीं।'
                  : 'Free cancellation anytime before tractor arrives. Zero advance charges required.'}
              </span>
            </div>
          </div>

          {/* Desktop & Mobile Submit Action */}
          <div className="space-y-3">
            <button
              type="submit"
              disabled={isSubmitting || user?.is_suspended}
              className={`w-full py-4 sm:py-4.5 text-white font-black text-base sm:text-lg rounded-2xl shadow-lg transition-all flex items-center justify-center gap-3 min-h-[52px] ${
                user?.is_suspended
                  ? 'bg-slate-400 cursor-not-allowed opacity-80'
                  : 'bg-[#1F6B3B] hover:bg-[#12452A] active:scale-[0.99] hover:shadow-xl cursor-pointer disabled:opacity-50'
              }`}
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{language === 'hi' ? 'अनुरोध भेजा जा रहा है...' : 'Sending Request...'}</span>
                </div>
              ) : user?.is_suspended ? (
                <span>
                  {language === 'hi'
                    ? 'खाता निलंबित — कृपया ऊपर पुनः सक्रिय करें'
                    : 'Account Suspended — Please Reactivate Above'}
                </span>
              ) : (
                <>
                  <span>
                    {language === 'hi'
                      ? `बुकिंग पक्की करें • ₹${pricing.total}`
                      : `Confirm Booking • ₹${pricing.total}`}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-slate-400 font-medium">
              🔒 {language === 'hi' ? 'सुरक्षित व सत्यापित ट्रैक्टर सेवा' : '100% Verified Tractor Service'}
            </p>
          </div>
        </form>

        {/* Mobile Sticky Booking Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 sm:hidden z-40 shadow-xl flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold text-slate-400 block uppercase">
              {language === 'hi' ? 'कुल किराया' : 'Total Fare'}
            </span>
            <span className="text-xl font-black text-emerald-800">
              ₹{pricing.total}
            </span>
          </div>

          <button
            onClick={handleBookingSubmit}
            disabled={isSubmitting || user?.is_suspended}
            className={`flex-1 py-3 px-4 text-white font-black text-sm rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all ${
              user?.is_suspended
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-[#1F6B3B] hover:bg-[#12452A] active:scale-95'
            }`}
          >
            <span>
              {user?.is_suspended
                ? (language === 'hi' ? 'खाता निलंबित' : 'Suspended')
                : (language === 'hi' ? 'बुकिंग पक्की करें' : 'Confirm Ride')}
            </span>
            {!user?.is_suspended && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
