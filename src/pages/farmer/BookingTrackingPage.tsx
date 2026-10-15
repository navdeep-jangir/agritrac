import React, { useState } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { AgritracStore } from '@/lib/store';
import { BookingTimeline } from '@/components/booking/BookingTimeline';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ReviewModal } from '@/components/booking/ReviewModal';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils';
import {
  Tractor,
  Calendar,
  Clock,
  MapPin,
  Phone,
  CheckCircle2,
  Share2,
  Sparkles,
  ChevronLeft,
  Star,
  FileCheck2,
  PlayCircle,
  MessageSquare,
  AlertTriangle,
  XCircle,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Info
} from 'lucide-react';
import { getCancellationEligibility } from '@/lib/validation';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';

export const BookingTrackingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const justBooked = searchParams.get('justBooked') === 'true';
  const navigate = useNavigate();

  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const [booking, setBooking] = useState(() => AgritracStore.getBookingById(id || ''));
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  if (!booking) {
    return (
      <div className="min-h-screen bg-[#F7FAF5] py-16 px-4 text-center font-sans">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-4">
          <Tractor className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          {language === 'hi' ? 'बुकिंग नहीं मिली' : 'Booking Not Found'}
        </h2>
        <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto">
          {language === 'hi' ? 'यह बुकिंग उपलब्ध नहीं है।' : 'This booking record could not be found.'}
        </p>
        <Link
          to="/farmer/bookings"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#1F6B3B] text-white font-bold text-xs rounded-2xl shadow"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{t('nav.myBookings')}</span>
        </Link>
      </div>
    );
  }

  const tractor = booking.tractor || AgritracStore.getTractorById(booking.tractor_id);
  const eligibility = getCancellationEligibility(booking);

  // Status transitions for demo exploration & testing
  const handleSimulateStatus = (nextStatus: 'confirmed' | 'in_progress' | 'completed' | 'cancelled') => {
    const res = AgritracStore.updateBookingStatus(booking.id, nextStatus);
    if (res.success && res.booking) {
      setBooking({ ...res.booking });
    } else if (res.error) {
      alert(res.error);
    }
  };

  // Farmer Cancellation
  const handleConfirmCancel = () => {
    const res = AgritracStore.updateBookingStatus(
      booking.id,
      'cancelled',
      cancelReason || (language === 'hi' ? 'किसान द्वारा रद्द' : 'Cancelled by farmer'),
      user?.full_name || (language === 'hi' ? 'किसान' : 'Farmer')
    );
    if (res.success && res.booking) {
      setBooking({ ...res.booking });
      setShowCancelModal(false);
    } else {
      alert(res.error || 'Failed to cancel');
    }
  };

  const getCleanPhone = (phoneStr?: string) => {
    if (!phoneStr) return '9876543210';
    return phoneStr.replace(/[^0-9]/g, '');
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-6 px-4 sm:px-6 lg:px-8 pb-32 lg:pb-16 font-sans">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex items-center justify-between">
          <Link
            to="/farmer/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-800 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-emerald-700" />
            <span>{t('nav.myBookings')}</span>
          </Link>

          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            {language === 'hi' ? 'बुकिंग ID:' : 'Booking ID:'} #{booking.id.slice(-6)}
          </span>
        </div>

        {/* Just Booked Celebration Alert */}
        {justBooked && (
          <div className="p-4 sm:p-5 bg-emerald-700 text-white rounded-3xl shadow-lg flex items-center justify-between gap-4 animate-in slide-in-from-top-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-100" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm sm:text-base">
                  {t('booking.successTitle')}
                </h3>
                <p className="text-xs text-emerald-100 mt-0.5">
                  {t('booking.successDesc')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Live Status Hero Card (Uber/Rapido Style) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
          {/* Status Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-100">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                {language === 'hi' ? 'वर्तमान स्थिति' : 'Current Status'}
              </span>
              <div className="flex items-center gap-3">
                <StatusBadge status={booking.status} className="text-sm px-4 py-1.5" />
                {booking.status === 'pending' && (
                  <span className="text-xs text-amber-700 font-bold animate-pulse flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping inline-block" />
                    {language === 'hi' ? 'मालिक की स्वीकृति का इंतज़ार' : 'Awaiting confirmation'}
                  </span>
                )}
                {booking.status === 'confirmed' && (
                  <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    {language === 'hi' ? 'ट्रैक्टर समय पर पहुंचेगा' : 'Scheduled on time'}
                  </span>
                )}
                {booking.status === 'in_progress' && (
                  <span className="text-xs text-blue-700 font-bold flex items-center gap-1">
                    <Tractor className="w-4 h-4 text-blue-600 animate-bounce" />
                    {language === 'hi' ? 'खेत पर जुताई जारी है' : 'Work in progress'}
                  </span>
                )}
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[11px] font-semibold text-slate-400 block">
                {language === 'hi' ? 'कुल किराया' : 'Total Fare'}
              </span>
              <span className="text-2xl font-black text-emerald-800">
                {formatCurrency(booking.total_amount)}
              </span>
              <span className="block text-[10px] font-bold text-slate-500 uppercase mt-0.5">
                {booking.payment_method === 'cash'
                  ? (language === 'hi' ? 'काम बाद नकद' : 'Cash on completion')
                  : 'UPI Paid'}
              </span>
            </div>
          </div>

          {/* 4-Step Ride Journey Timeline */}
          <BookingTimeline
            status={booking.status}
            rejectionReason={booking.rejection_reason}
          />

          {/* 2-Hour Cancellation Policy Banner */}
          {(booking.status === 'pending' || booking.status === 'confirmed') && (
            <div
              className={`p-4 rounded-2xl border text-xs flex items-start gap-3 transition-colors ${
                eligibility.canFarmerCancel
                  ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                  : 'bg-red-50/80 border-red-200 text-red-950'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  eligibility.canFarmerCancel
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {eligibility.canFarmerCancel ? (
                  <Clock className="w-5 h-5 text-amber-700" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                )}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span>
                    {language === 'hi'
                      ? '2-घंटे की रद्दीकरण नीति (Cancellation Policy)'
                      : '2-Hour Free Cancellation Policy'}
                  </span>
                  {eligibility.canFarmerCancel ? (
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {language === 'hi' ? 'निःशुल्क रद्द उपलब्ध' : 'Free Cancel Eligible'}
                    </span>
                  ) : (
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-100 text-red-800">
                      {language === 'hi' ? 'समय सीमा समाप्त' : 'Deadline Passed'}
                    </span>
                  )}
                </div>
                {eligibility.canFarmerCancel ? (
                  <p className="text-[11px] leading-relaxed text-amber-900/90 font-medium">
                    {language === 'hi'
                      ? `आप काम शुरू होने से 2 घंटे पहले तक (${eligibility.deadlineDisplay} तक) बिना किसी शुल्क के बुकिंग रद्द कर सकते हैं। शेष समय: ~${eligibility.hoursRemaining} घंटे।`
                      : `You can cancel free of charge up to 2 hours before the start time (until ${eligibility.deadlineDisplay}). Remaining time: ~${eligibility.hoursRemaining} hrs.`}
                  </p>
                ) : (
                  <p className="text-[11px] leading-relaxed text-red-900/90 font-medium">
                    {language === 'hi'
                      ? `काम शुरू होने में 2 घंटे से कम समय बाकी है (${eligibility.deadlineDisplay} बीत चुकी है)। ट्रैक्टर मालिक तैयारी कर चुके हैं। यदि जरूरी हो तो सीधे ट्रैक्टर मालिक से फोन पर संपर्क करें।`
                      : `Less than 2 hours remain before start time (deadline ${eligibility.deadlineDisplay} passed). The tractor may already be dispatched. Direct owner contact is recommended.`}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Cancelled Booking Notice & Audit */}
          {booking.status === 'cancelled' && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-3">
              <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1">
                <h5 className="font-bold text-sm text-red-950">
                  {language === 'hi' ? 'यह बुकिंग रद्द कर दी गई है' : 'This Booking Was Cancelled'}
                </h5>
                {booking.cancellation_reason && (
                  <p className="text-[11px] text-red-800 font-medium">
                    <strong>{language === 'hi' ? 'कारण: ' : 'Reason: '}</strong>
                    {booking.cancellation_reason}
                  </p>
                )}
                {booking.cancelled_by && (
                  <p className="text-[10px] text-red-600">
                    {language === 'hi' ? 'रद्दकर्ता: ' : 'Cancelled By: '}
                    <strong>{booking.cancelled_by}</strong>
                    {booking.cancelled_at && ` • ${formatDateTime(booking.cancelled_at, language)}`}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Owner & Tractor Ride Card (Driver Info) */}
          <div className="p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200/90 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {language === 'hi' ? 'ट्रैक्टर एवं मालिक विवरण' : 'Tractor & Owner Details'}
              </span>
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-700" />
                <span>{language === 'hi' ? 'सत्यापित' : 'Verified'}</span>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-2xl bg-white overflow-hidden shrink-0 border border-slate-200 shadow-2xs">
                  <img
                    src={tractor?.images[0] || DEFAULT_TRACTOR_IMAGE}
                    alt={tractor?.model}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-black text-base text-slate-900 leading-tight">
                    {tractor?.brand} {tractor?.model}
                  </h4>
                  <p className="text-xs font-semibold text-slate-600 mt-0.5">
                    {language === 'hi' ? 'मालिक:' : 'Owner:'} <strong className="text-slate-900">{tractor?.owner_name || 'रामकिशन यादव'}</strong>
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                    <span className="bg-slate-200/70 text-slate-800 px-2 py-0.5 rounded font-bold text-[11px]">
                      {tractor?.horsepower || '45'} HP
                    </span>
                    <span>•</span>
                    <span className="flex items-center text-amber-600 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-0.5" />
                      {tractor?.rating ? tractor.rating.toFixed(1) : '4.9'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Direct Call & WhatsApp */}
              <div className="flex flex-wrap sm:flex-col gap-2">
                <a
                  href={`tel:${tractor?.owner_phone || '+919876543210'}`}
                  className="flex-1 sm:flex-initial py-3 px-5 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                >
                  <Phone className="w-4 h-4 text-[#F4C542]" />
                  <span>{language === 'hi' ? 'मालिक को कॉल करें' : 'Call Owner'}</span>
                </a>

                <a
                  href={`https://wa.me/91${getCleanPhone(tractor?.owner_phone)}?text=${encodeURIComponent(
                    language === 'hi'
                      ? `नमस्ते, मैंने AgriTrac पर आपके ट्रैक्टर ${tractor?.brand} ${tractor?.model} की बुकिंग #${booking.id.slice(-6)} की है।`
                      : `Hello, I have booked your tractor ${tractor?.brand} ${tractor?.model} on AgriTrac (Booking #${booking.id.slice(-6)}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-initial py-3 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-700" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Schedule & Location Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
              <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block">
                {language === 'hi' ? 'खेत और समय' : 'Work & Field Details'}
              </span>
              <p className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {formatDate(booking.work_date, language)} ({booking.start_time} बजे)
                </span>
              </p>
              <p className="flex items-center gap-2 text-slate-700 font-semibold">
                <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {booking.duration_hours} {t('booking.hours')} {booking.with_driver ? `(${language === 'hi' ? 'ड्राइवर सहित' : 'with driver'})` : `(${language === 'hi' ? 'बिना ड्राइवर' : 'self-drive'})`}
                </span>
              </p>
              <p className="flex items-start gap-2 text-slate-700 font-semibold">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{booking.work_location}</span>
              </p>
              {booking.implements_requested.length > 0 && (
                <div className="pt-1 text-slate-700">
                  <span className="text-slate-500 font-bold">{language === 'hi' ? 'उपकरण: ' : 'Equipment: '}</span>
                  <span className="font-semibold">{booking.implements_requested.join(', ')}</span>
                </div>
              )}
              {booking.farmer_notes && (
                <p className="text-slate-500 italic pt-1">
                  "{booking.farmer_notes}"
                </p>
              )}
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
              <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block">
                {language === 'hi' ? 'किराया हिसाब' : 'Fare Breakdown'}
              </span>
              <div className="space-y-1.5 text-slate-600">
                <div className="flex justify-between">
                  <span>{t('booking.baseRental')}:</span>
                  <span className="font-bold text-slate-900">{formatCurrency(booking.base_rental_amount)}</span>
                </div>
                {booking.driver_charges > 0 && (
                  <div className="flex justify-between">
                    <span>{t('booking.driverFee')}:</span>
                    <span className="font-bold text-slate-900">{formatCurrency(booking.driver_charges)}</span>
                  </div>
                )}
                {booking.equipment_charges > 0 && (
                  <div className="flex justify-between">
                    <span>{t('booking.equipmentFee')}:</span>
                    <span className="font-bold text-slate-900">{formatCurrency(booking.equipment_charges)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{t('booking.serviceFee')}:</span>
                  <span className="font-bold text-slate-900">{formatCurrency(booking.service_fee)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-slate-900 text-sm">
                  <span>{t('booking.total')}:</span>
                  <span className="text-emerald-800 text-base">{formatCurrency(booking.total_amount)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Row: Cancel or Rate */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {(booking.status === 'pending' || booking.status === 'confirmed') && (
              <button
                onClick={() => setShowCancelModal(true)}
                className="py-3 px-4 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 font-bold text-xs rounded-xl border border-slate-200 transition-colors flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4 text-slate-500 group-hover:text-red-600" />
                <span>{language === 'hi' ? 'बुकिंग रद्द करें' : 'Cancel Booking'}</span>
              </button>
            )}

            {booking.status === 'completed' && (
              <button
                onClick={() => setIsReviewOpen(true)}
                className="py-3 px-5 bg-[#F4C542] hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <Star className="w-4 h-4 fill-slate-950" />
                <span>{language === 'hi' ? 'अनुभव की रेटिंग दें' : 'Rate Your Ride'}</span>
              </button>
            )}

            {(booking.status === 'completed' || booking.status === 'cancelled' || booking.status === 'rejected') && (
              <Link
                to="/tractors"
                className="py-3 px-5 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black text-xs sm:text-sm rounded-xl shadow-sm flex items-center gap-2 ml-auto"
              >
                <Tractor className="w-4 h-4 text-[#F4C542]" />
                <span>{language === 'hi' ? 'दूसरा ट्रैक्टर बुक करें' : 'Book Another Tractor'}</span>
              </Link>
            )}
          </div>

          {/* Interactive Lifecycle Simulator (Clear testing tool for demo) */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-dashed border-slate-300 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-600 flex items-center gap-1.5">
              <span>🛠️</span>
              <span>{language === 'hi' ? 'डेमो स्थिति परिवर्तन (Test Lifecycle):' : 'Demo Ride Simulator:'}</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {booking.status === 'pending' && (
                <button
                  onClick={() => handleSimulateStatus('confirmed')}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs"
                >
                  ✓ {language === 'hi' ? 'मालिक की स्वीकृति (Accept)' : 'Simulate Owner Accept'}
                </button>
              )}
              {booking.status === 'confirmed' && (
                <button
                  onClick={() => handleSimulateStatus('in_progress')}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs"
                >
                  ▶ {language === 'hi' ? 'काम शुरू करें (Start Job)' : 'Start Field Work'}
                </button>
              )}
              {booking.status === 'in_progress' && (
                <button
                  onClick={() => handleSimulateStatus('completed')}
                  className="px-3 py-1.5 bg-green-700 hover:bg-green-800 text-white font-bold rounded-xl shadow-xs"
                >
                  ✓ {language === 'hi' ? 'काम पूरा करें (Mark Complete)' : 'Mark Work Completed'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cancellation Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              eligibility.canFarmerCancel ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
            }`}>
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  eligibility.canFarmerCancel ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                  {eligibility.canFarmerCancel
                    ? (language === 'hi' ? 'निःशुल्क रद्दीकरण अवधि' : 'Free Cancellation Window')
                    : (language === 'hi' ? '2-घंटे की सीमा समाप्त' : '2-Hr Window Passed')}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  #{booking.id.slice(-6)}
                </span>
              </div>

              <h3 className="font-black text-lg text-slate-900">
                {language === 'hi' ? 'क्या आप बुकिंग रद्द करना चाहते हैं?' : 'Cancel this Booking?'}
              </h3>

              {eligibility.canFarmerCancel ? (
                <p className="text-xs text-slate-600 mt-1">
                  {language === 'hi'
                    ? `आप समय पर रद्द कर रहे हैं (${eligibility.deadlineDisplay} से पहले)। यह रद्दीकरण निःशुल्क है।`
                    : `You are canceling on time (before ${eligibility.deadlineDisplay}). This cancellation is free.`}
                </p>
              ) : (
                <div className="mt-2 p-3 bg-red-50 rounded-xl border border-red-200 text-xs text-red-800 space-y-1">
                  <p className="font-bold">
                    {language === 'hi'
                      ? `चेतावनी: शुरू होने में 2 घंटे से कम समय बचा है (${eligibility.deadlineDisplay} बीत चुकी है)।`
                      : `Warning: Less than 2 hours remain (deadline ${eligibility.deadlineDisplay} passed).`}
                  </p>
                  <p className="text-[11px] text-red-700">
                    {language === 'hi'
                      ? 'ट्रैक्टर मालिक प्रस्थान की तैयारी कर चुके हो सकते हैं। कृपया पहले सीधे मालिक से फोन पर बात करें।'
                      : 'The owner may have already prepared the tractor. Please contact the owner directly before cancelling.'}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'hi' ? 'रद्द करने का कारण चुनें' : 'Reason for Cancellation'}
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              >
                <option value="">{language === 'hi' ? 'कारण चुनें...' : 'Select a reason...'}</option>
                <option value="मौसम खराब है / बारिश">
                  {language === 'hi' ? 'बारिश / मौसम खराब है' : 'Bad weather / Rain'}
                </option>
                <option value="खेत का काम टल गया">
                  {language === 'hi' ? 'खेत का काम आगे टल गया' : 'Field work postponed'}
                </option>
                <option value="दूसरा ट्रैक्टर मिल गया">
                  {language === 'hi' ? 'दूसरा ट्रैक्टर मिल गया' : 'Found another tractor'}
                </option>
                <option value="मालिक से बात करके रद्द किया">
                  {language === 'hi' ? 'मालिक से बात करके सहमति से रद्द किया' : 'Mutually agreed with owner'}
                </option>
                <option value="गलती से बुक हो गया था">
                  {language === 'hi' ? 'गलती से बुक हो गया था' : 'Booked by mistake'}
                </option>
              </select>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                {language === 'hi' ? 'हाँ, बुकिंग रद्द करें' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {isReviewOpen && (
        <ReviewModal
          booking={booking}
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          onSuccess={() => {
            const updated = AgritracStore.getBookingById(booking.id);
            if (updated) setBooking(updated);
          }}
        />
      )}
    </div>
  );
};
