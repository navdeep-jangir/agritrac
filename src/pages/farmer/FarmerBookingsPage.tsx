import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ReviewModal } from '@/components/booking/ReviewModal';
import { LiveTrackingModal } from '@/components/booking/LiveTrackingModal';
import { BookingReceiptModal } from '@/components/farmer/BookingReceiptModal';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils';
import { getCancellationEligibility } from '@/lib/validation';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import { FarmerSuspensionBanner } from '@/components/common/FarmerSuspensionBanner';
import {
  CalendarCheck,
  Calendar,
  Clock,
  MapPin,
  Tractor,
  Star,
  Phone,
  ChevronRight,
  RotateCcw,
  XCircle,
  AlertTriangle,
  Info,
  Receipt
} from 'lucide-react';
import { Booking } from '@/types/database';

export const FarmerBookingsPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');
  const [selectedBookingForReview, setSelectedBookingForReview] = useState<Booking | null>(null);
  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('');
  const [trackingBookingId, setTrackingBookingId] = useState<string | null>(null);
  const [receiptBooking, setReceiptBooking] = useState<Booking | null>(null);

  const bookings = user ? AgritracStore.getFarmerBookings(user.id) : AgritracStore.getBookings();

  const filtered = bookings.filter((b) => {
    if (activeTab === 'active') {
      return b.status === 'pending' || b.status === 'confirmed' || b.status === 'in_progress';
    }
    if (activeTab === 'completed') {
      return b.status === 'completed';
    }
    if (activeTab === 'cancelled') {
      return b.status === 'cancelled' || b.status === 'rejected';
    }
    return true;
  });

  const handleConfirmCancel = () => {
    if (!cancellingBooking) return;
    const res = AgritracStore.updateBookingStatus(
      cancellingBooking.id,
      'cancelled',
      cancelReason || (language === 'hi' ? 'किसान द्वारा रद्द' : 'Cancelled by farmer'),
      'farmer'
    );
    if (res.success) {
      setCancellingBooking(null);
      setCancelReason('');
      window.location.reload();
    } else {
      alert(res.error || 'Failed to cancel');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-6 px-4 sm:px-6 lg:px-8 pb-32 lg:pb-16 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <CalendarCheck className="w-7 h-7 text-emerald-700" />
              <span>{language === 'hi' ? 'मेरी राइड्स (My Rides)' : t('nav.myBookings')}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {language === 'hi'
                ? 'आपके द्वारा बुक किए गए सभी ट्रैक्टरों की पूरी स्थिति, रसीदें और इतिहास'
                : 'Track, manage, and rebook all your farm tractor rides and history'}
            </p>
          </div>

          <Link
            to="/tractors"
            className="py-3 px-5 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black text-xs sm:text-sm rounded-2xl shadow-md transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <Tractor className="w-4 h-4 text-[#F4C542]" />
            <span>{language === 'hi' ? 'नया ट्रैक्टर बुक करें' : 'Book a Tractor'}</span>
          </Link>
        </div>

        {/* Account Suspension Banner if Farmer is Suspended */}
        <FarmerSuspensionBanner onReactivated={() => window.location.reload()} />

        {/* Account Reliability Card */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                {language === 'hi' ? 'राइड विश्वसनीयता ट्रैकर:' : 'Ride Reliability Counter:'}
              </span>
              <span
                className={`text-xs font-black px-2.5 py-0.5 rounded-full font-mono ${
                  (user?.consecutive_cancellations || 0) === 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : (user?.consecutive_cancellations || 0) < 4
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {user?.consecutive_cancellations || 0} / 5
              </span>
              {user?.is_suspended ? (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-red-600 text-white animate-pulse">
                  {language === 'hi' ? 'निलंबित (Suspended)' : 'Suspended'}
                </span>
              ) : (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  {language === 'hi' ? 'सक्रिय खाता (Active)' : 'Active'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600">
              {language === 'hi'
                ? 'नियम: लगातार 5 राइड्स रद्द करने पर खाता निलंबित हो जाएगा। 1 राइड पूरी करने पर काउंटर 0 पर रीसेट हो जाता है।'
                : 'Policy: Reaching 5 consecutive cancellations suspends account. 1 completed ride resets counter to 0.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            {[1, 2, 3, 4, 5].map((slot) => {
              const count = user?.consecutive_cancellations || 0;
              const isFilled = count >= slot;
              return (
                <div
                  key={slot}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs transition-all ${
                    isFilled
                      ? count >= 5
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'bg-amber-500 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                  title={`Cancellation ${slot} of 5`}
                >
                  {slot}
                </div>
              );
            })}
          </div>
        </div>

        {/* 4 Uber-style Tab Filters */}
        <div className="grid grid-cols-4 p-1.5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs gap-1">
          {[
            { id: 'all', label: language === 'hi' ? 'सभी' : 'All', sub: `(${bookings.length})` },
            { id: 'active', label: language === 'hi' ? 'सक्रिय' : 'Active', sub: `(${bookings.filter(b => b.status === 'pending' || b.status === 'confirmed' || b.status === 'in_progress').length})` },
            { id: 'completed', label: language === 'hi' ? 'पूर्ण' : 'Completed', sub: `(${bookings.filter(b => b.status === 'completed').length})` },
            { id: 'cancelled', label: language === 'hi' ? 'रद्द' : 'Cancelled', sub: `(${bookings.filter(b => b.status === 'cancelled' || b.status === 'rejected').length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`py-2.5 px-2 text-xs font-black rounded-xl transition-all cursor-pointer text-center ${
                activeTab === tab.id
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 bg-transparent'
              }`}
            >
              <span>{tab.label}</span> <span className="text-[10px] opacity-80">{tab.sub}</span>
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 sm:p-14 text-center border border-slate-200 shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <Tractor className="w-8 h-8 text-[#1F6B3B]" />
            </div>
            <h3 className="text-lg font-black text-slate-900">
              {language === 'hi' ? 'इस श्रेणी में कोई राइड नहीं है' : 'No Rides in this Category'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              {language === 'hi'
                ? 'खेत की जुताई या ढुलाई के लिए अपने नजदीकी ट्रैक्टर मालिकों से तुरंत संपर्क करें।'
                : 'Need a tractor for plowing or harvesting? Discover tractors nearby right now.'}
            </p>
            <Link
              to="/tractors"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1F6B3B] text-white font-black rounded-2xl text-xs sm:text-sm shadow-md hover:bg-[#12452A] transition-all"
            >
              <Tractor className="w-4 h-4 text-[#F4C542]" />
              <span>{language === 'hi' ? 'ट्रैक्टर खोजें और बुक करें' : 'Find & Book Tractor'}</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((booking) => {
              const tractor = booking.tractor || AgritracStore.getTractorById(booking.tractor_id);
              const isActive =
                booking.status === 'pending' ||
                booking.status === 'confirmed' ||
                booking.status === 'in_progress';
              const eligibility = getCancellationEligibility(booking);

              return (
                <div
                  key={booking.id}
                  className={`bg-white rounded-3xl p-5 sm:p-6 border transition-all space-y-4 shadow-sm hover:shadow-md ${
                    isActive ? 'border-emerald-300 ring-2 ring-emerald-500/10' : 'border-slate-200/90'
                  }`}
                >
                  {/* Top card row: Vehicle info + Status badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <img
                        src={tractor?.images[0] || DEFAULT_TRACTOR_IMAGE}
                        alt={tractor?.model}
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_TRACTOR_IMAGE;
                        }}
                        className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover shrink-0 border border-slate-200 shadow-2xs"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-extrabold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                            {tractor?.brand}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">
                            #{booking.id.slice(-6)}
                          </span>
                        </div>
                        <h3 className="font-black text-base sm:text-lg text-slate-900 leading-tight mt-0.5">
                          {tractor?.brand} {tractor?.model}
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5 font-medium">
                          {language === 'hi' ? 'मालिक:' : 'Owner:'} <strong className="text-slate-900">{tractor?.owner_name || 'रामकिशन'}</strong>
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-slate-500">
                          <span className="font-bold text-slate-700">{tractor?.horsepower || '50'} HP</span>
                          {tractor?.registration_number && (
                            <span className="font-mono bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded border border-slate-300 font-bold">
                              {tractor.registration_number}
                            </span>
                          )}
                          <span>•</span>
                          <span>{booking.with_driver ? (language === 'hi' ? 'ड्राइवर सहित' : 'With Driver') : (language === 'hi' ? 'सेल्फ-ड्राइव' : 'Self-Drive')}</span>
                          {booking.status === 'confirmed' && (
                            <span className="text-[10px] font-mono font-black bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full ml-1">
                              OTP: {booking.start_otp || '4821'}
                            </span>
                          )}
                          {booking.status === 'in_progress' && (
                            <span className="text-[10px] font-mono font-black bg-blue-100 text-blue-900 border border-blue-300 px-2 py-0.5 rounded-full ml-1">
                              End OTP: {booking.end_otp || '7935'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <StatusBadge status={booking.status} />
                      <div className="text-base sm:text-xl font-black text-emerald-800 mt-1">
                        {formatCurrency(booking.total_amount)}
                      </div>
                      <span className={`inline-block text-[10px] font-bold uppercase mt-0.5 px-2 py-0.5 rounded ${
                        booking.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {booking.payment_method === 'cash' ? (language === 'hi' ? 'काम बाद नकद' : 'Cash on Job') : 'UPI'} • {booking.payment_status}
                      </span>
                    </div>
                  </div>

                  {/* Summary Grid (Uber Ride Details) */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50 p-3.5 rounded-2xl text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('booking.date')}</span>
                        <span className="font-bold text-slate-800">{formatDate(booking.work_date, language)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('booking.time')}</span>
                        <span className="font-bold text-slate-800">
                          {booking.start_time} ({booking.duration_hours}h)
                        </span>
                      </div>
                    </div>

                    <div className="col-span-2 sm:col-span-1 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div className="truncate">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">{language === 'hi' ? 'खेत का स्थान' : 'Location'}</span>
                        <span className="font-bold text-slate-800 truncate block">
                          {booking.work_location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Cancellation Reason if cancelled */}
                  {booking.status === 'cancelled' && (
                    <div className="p-3 bg-red-50/70 border border-red-200 rounded-2xl text-xs text-red-900 flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">
                          {language === 'hi' ? 'रद्द करने का कारण: ' : 'Cancellation Reason: '}
                        </span>
                        <span>{booking.cancellation_reason || (language === 'hi' ? 'किसान द्वारा रद्द' : 'Cancelled')}</span>
                        {booking.cancelled_at && (
                          <span className="block text-[10px] text-red-600 mt-0.5">
                            {formatDateTime(booking.cancelled_at, language)}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 2-Hour Cancellation Notice Banner for Active Rides */}
                  {isActive && (
                    <div className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                      eligibility.isEligibleForFreeCancel
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50/70 border-amber-200 text-amber-900'
                    }`}>
                      <div className="flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-[11px] font-medium">
                          {eligibility.isEligibleForFreeCancel
                            ? (language === 'hi'
                                ? `निःशुल्क रद्दीकरण: ${eligibility.deadlineDisplay} तक (${eligibility.remainingTextHi})`
                                : `Free cancellation until ${eligibility.deadlineDisplay} (${eligibility.remainingTextEn})`)
                            : (language === 'hi'
                                ? `2 घंटे की समय सीमा समाप्त। रद्दीकरण प्रतिबंधित है।`
                                : `Within 2h of start: Cancellation restricted.`)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Card bottom actions (Uber Track / Rebook / Call / Cancel) */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      {tractor?.owner_phone && (
                        <a
                          href={`tel:${tractor.owner_phone}`}
                          className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors flex items-center gap-1 text-xs font-bold"
                          title={language === 'hi' ? 'मालिक को कॉल करें' : 'Call Owner'}
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-700" />
                          <span className="hidden sm:inline">{language === 'hi' ? 'कॉल करें' : 'Call'}</span>
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Cancel button for pending and confirmed bookings */}
                      {(booking.status === 'pending' || booking.status === 'confirmed') && (
                        <button
                          onClick={() => setCancellingBooking(booking)}
                          className="px-3 py-2 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-200 font-bold text-xs rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{language === 'hi' ? 'रद्द करें' : 'Cancel'}</span>
                        </button>
                      )}

                      {booking.status === 'completed' && (
                        <button
                          onClick={() => setSelectedBookingForReview(booking)}
                          className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span>{t('common.rateBooking')}</span>
                        </button>
                      )}

                      {/* Rebook shortcut */}
                      {(booking.status === 'completed' || booking.status === 'cancelled') && tractor && (
                        <Link
                          to={`/book/${tractor.id}`}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
                          <span>{language === 'hi' ? 'दोबारा बुक करें' : 'Book Again'}</span>
                        </Link>
                      )}

                      {/* Receipt Button */}
                      <button
                        type="button"
                        onClick={() => setReceiptBooking(booking)}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5 text-slate-600" />
                        <span>{language === 'hi' ? 'रसीद' : 'Receipt'}</span>
                      </button>

                      {/* Live Tracking Map Modal for confirmed & in_progress */}
                      {(booking.status === 'confirmed' || booking.status === 'in_progress') && (
                        <button
                          type="button"
                          onClick={() => setTrackingBookingId(booking.id)}
                          className="px-3.5 py-2 bg-[#143D24] hover:bg-[#0c2817] text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>📍</span>
                          <span>{language === 'hi' ? 'लाइव ट्रैक' : 'Track Live'}</span>
                        </button>
                      )}

                      {/* Primary Track button */}
                      <Link
                        to={`/booking/${booking.id}/track`}
                        className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
                      >
                        <span>{language === 'hi' ? 'ट्रैक करें' : 'Track'}</span>
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancellation Modal with Reliability Policy Enforcement */}
      {cancellingBooking && (() => {
        const eligibility = getCancellationEligibility(cancellingBooking);

        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 border border-slate-200">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                eligibility.isEligibleForFreeCancel ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
              }`}>
                {eligibility.isEligibleForFreeCancel ? (
                  <Clock className="w-6 h-6" />
                ) : (
                  <AlertTriangle className="w-6 h-6" />
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    eligibility.isEligibleForFreeCancel ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {eligibility.isEligibleForFreeCancel
                      ? (language === 'hi' ? 'निःशुल्क रद्दीकरण' : 'Free Cancellation')
                      : (language === 'hi' ? 'विलंब रद्दीकरण (शुल्क लागू)' : 'Late Cancellation (Fee Applies)')}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    #{cancellingBooking.id.slice(-6)}
                  </span>
                </div>

                <h3 className="font-black text-lg text-slate-900">
                  {language === 'hi' ? 'राइड रद्दीकरण' : 'Cancel Ride'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {cancellingBooking.tractor?.brand} {cancellingBooking.tractor?.model}
                </p>
              </div>

              {/* Policy explanation */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
                <span className="font-bold text-slate-800 block text-[11px]">
                  {language === 'hi' ? 'रद्दीकरण नीति विवरण:' : 'Cancellation Policy Details:'}
                </span>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  {language === 'hi' ? eligibility.policyNoteHi : eligibility.policyNoteEn}
                </p>
                <div className="pt-1 flex justify-between items-center text-[11px] font-bold">
                  <span className="text-slate-500">
                    {language === 'hi' ? 'समय सीमा:' : 'Deadline:'} {eligibility.deadlineDisplay}
                  </span>
                  <span className={eligibility.applicableFee === 0 ? 'text-emerald-700' : 'text-red-700'}>
                    {eligibility.applicableFee === 0 ? 'Fee: ₹0' : `Fee: ₹${eligibility.applicableFee}`}
                  </span>
                </div>
              </div>

              {eligibility.canFarmerCancel ? (
                <>
                  {eligibility.isEligibleForFreeCancel ? (
                    <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 font-medium">
                      ✓ {language === 'hi'
                        ? `आप समय सीमा के अंदर हैं (${eligibility.remainingTextHi})। रद्दीकरण निःशुल्क है।`
                        : `You are within the window (${eligibility.remainingTextEn}). Free cancellation applies.`}
                    </div>
                  ) : (
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 space-y-1">
                      <p className="font-bold text-amber-900">
                        {language === 'hi'
                          ? `⚠️ समय सीमा समाप्त: ₹${eligibility.applicableFee} शुल्क लागू होगा।`
                          : `⚠️ Deadline passed: ₹${eligibility.applicableFee} late cancellation fee applies.`}
                      </p>
                    </div>
                  )}

                  {/* Consecutive Cancellation Counter Impact Preview */}
                  {cancellingBooking.status === 'confirmed' ? (
                    <div className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                      ((user?.consecutive_cancellations || 0) + 1) >= 5
                        ? 'bg-red-50 border-red-300 text-red-950'
                        : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}>
                      <div className="flex items-center justify-between font-bold">
                        <span>
                          {language === 'hi' ? 'लगातार रद्दीकरण प्रभाव:' : 'Consecutive Cancellation Impact:'}
                        </span>
                        <span className="font-mono px-2 py-0.5 bg-white/80 rounded border font-bold">
                          {user?.consecutive_cancellations || 0} / 5 ➔ {Math.min(5, (user?.consecutive_cancellations || 0) + 1)} / 5
                        </span>
                      </div>
                      {((user?.consecutive_cancellations || 0) + 1) >= 5 ? (
                        <p className="text-[11px] font-bold text-red-700 leading-relaxed">
                          {language === 'hi'
                            ? '🚨 अंतिम चेतावनी: यह आपका 5वाँ लगातार रद्दीकरण होगा! पुष्टि करते ही आपका खाता तुरंत निलंबित हो जाएगा और बहाली के लिए ₹299 शुल्क आवश्यक होगा।'
                            : '🚨 FINAL WARNING: This will be your 5th consecutive cancellation! Your account will be immediately suspended upon confirmation, requiring a ₹299 reactivation fee.'}
                        </p>
                      ) : (
                        <p className="text-[11px] text-amber-900 leading-relaxed">
                          {language === 'hi'
                            ? `सावधानी: यह रद्दीकरण ${(user?.consecutive_cancellations || 0) + 1}/5 गिना जाएगा। 5 लगातार रद्दीकरण पर खाता निलंबित हो जाएगा। 1 राइड पूरी करने पर यह 0 हो जाएगा।`
                            : `Notice: This will be cancellation ${(user?.consecutive_cancellations || 0) + 1} of 5. Reaching 5 consecutive cancellations suspends your account. 1 completed ride resets counter to 0.`}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
                      ℹ️ {language === 'hi'
                        ? 'लंबित (Pending) अनुरोध रद्द करने पर आपका रद्दीकरण काउंटर नहीं बढ़ता है।'
                        : 'Cancelling a pending request does not increment your consecutive cancellation counter.'}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'hi' ? 'रद्द करने का कारण:' : 'Cancellation Reason:'}
                    </label>
                    <select
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    >
                      <option value="">{language === 'hi' ? 'कारण चुनें...' : 'Select a reason...'}</option>
                      <option value="मौसम खराब / बारिश है">
                        {language === 'hi' ? 'मौसम खराब / बारिश है' : 'Bad weather / Rain'}
                      </option>
                      <option value="खेत का काम आगे टल गया">
                        {language === 'hi' ? 'खेत का काम आगे टल गया' : 'Farm work postponed'}
                      </option>
                      <option value="दूसरा ट्रैक्टर मिल गया">
                        {language === 'hi' ? 'दूसरा ट्रैक्टर मिल गया' : 'Found another tractor'}
                      </option>
                      <option value="गलती से बुक हो गया تھا">
                        {language === 'hi' ? 'गलती से बुक हो गया था' : 'Booked by mistake'}
                      </option>
                    </select>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setCancellingBooking(null)}
                      className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      {t('common.back')}
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmCancel}
                      className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow cursor-pointer"
                    >
                      {eligibility.applicableFee > 0
                        ? (language === 'hi' ? `स्वीकार करें व रद्द करें (₹${eligibility.applicableFee})` : `Confirm (₹${eligibility.applicableFee} Fee)`)
                        : (language === 'hi' ? 'हाँ, रद्द करें' : 'Confirm Cancel')}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 bg-red-50 rounded-xl border border-red-200 text-xs text-red-900 space-y-1">
                    <span className="font-bold block">
                      ⚠️ {language === 'hi' ? 'रद्दीकरण प्रतिबंधित है' : 'Cancellation Restricted'}
                    </span>
                    <p className="text-[11px] leading-relaxed">
                      {eligibility.reason}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600">
                    {language === 'hi'
                      ? 'आपातकालीन सहायता के लिए सीधे ट्रैक्टर मालिक या हेल्पलाइन पर संपर्क करें:'
                      : 'For assistance, contact the tractor owner or support directly:'}
                  </p>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setCancellingBooking(null)}
                      className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      {t('common.back')}
                    </button>
                    {cancellingBooking.tractor?.owner_phone && (
                      <a
                        href={`tel:${cancellingBooking.tractor.owner_phone}`}
                        className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{language === 'hi' ? 'मालिक को कॉल करें' : 'Call Owner'}</span>
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* Review Dialog */}
      {selectedBookingForReview && (
        <ReviewModal
          booking={selectedBookingForReview}
          isOpen={!!selectedBookingForReview}
          onClose={() => setSelectedBookingForReview(null)}
          onSuccess={() => setSelectedBookingForReview(null)}
        />
      )}

      {/* Uber-Style Live Tractor Tracking Modal */}
      {trackingBookingId && (
        <LiveTrackingModal
          bookingId={trackingBookingId}
          isOpen={!!trackingBookingId}
          onClose={() => setTrackingBookingId(null)}
        />
      )}

      {/* Booking Tax Invoice Receipt Modal */}
      {receiptBooking && (
        <BookingReceiptModal booking={receiptBooking} onClose={() => setReceiptBooking(null)} />
      )}
    </div>
  );
};
