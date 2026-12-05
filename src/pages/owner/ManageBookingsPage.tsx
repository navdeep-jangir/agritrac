import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  CalendarCheck,
  Check,
  X,
  Phone,
  PlayCircle,
  CheckCheck,
  Clock,
  Calendar,
  MapPin,
  ChevronLeft,
  ShieldCheck,
  AlertCircle,
  KeyRound,
  Radio,
  Map as MapIcon,
} from 'lucide-react';
import { Booking, BookingStatus } from '@/types/database';
import { useOwnerGpsSharing } from '@/hooks/useOwnerGpsSharing';
import { LiveTrackingModal } from '@/components/booking/LiveTrackingModal';

export const ManageBookingsPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const ownerId = user?.id || 'user-owner-1';
  const [bookings, setBookings] = useState(() => AgritracStore.getOwnerBookings(ownerId));
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'active' | 'completed'>('all');
  const [mapModal, setMapModal] = useState<{ bookingId: string; defaultSimulate: boolean } | null>(null);

  const { sharingBookingId, gpsError, toggleSharing } = useOwnerGpsSharing(
    bookings,
    () => setBookings(AgritracStore.getOwnerBookings(ownerId))
  );

  const handleStatusChange = (bookingId: string, newStatus: BookingStatus, reason?: string) => {
    const res = AgritracStore.updateBookingStatus(bookingId, newStatus, reason);
    if (res.success) {
      setBookings(AgritracStore.getOwnerBookings(ownerId));
    } else {
      alert(res.error || 'Failed to update booking status');
    }
  };

  const [otpModal, setOtpModal] = useState<{
    isOpen: boolean;
    booking: Booking | null;
    targetStatus: 'in_progress' | 'completed';
    expectedOtp: string;
    enteredOtp: string;
    error: string | null;
  }>({
    isOpen: false,
    booking: null,
    targetStatus: 'in_progress',
    expectedOtp: '',
    enteredOtp: '',
    error: null,
  });

  const handleOpenOtpModal = (booking: Booking, targetStatus: 'in_progress' | 'completed') => {
    const expected = targetStatus === 'in_progress' ? (booking.start_otp || '4821') : (booking.end_otp || '7935');
    setOtpModal({
      isOpen: true,
      booking,
      targetStatus,
      expectedOtp: expected,
      enteredOtp: '',
      error: null,
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpModal.booking) return;

    if (otpModal.enteredOtp.trim() !== otpModal.expectedOtp.trim()) {
      setOtpModal(prev => ({
        ...prev,
        error: language === 'hi'
          ? `गलत OTP दर्ज किया गया है। कृपया किसान से सही 4-अंकीय ${prev.targetStatus === 'in_progress' ? 'Start' : 'End'} OTP पूछें।`
          : `Invalid OTP. Please request the correct 4-digit ${prev.targetStatus === 'in_progress' ? 'Start' : 'End'} OTP from the farmer.`,
      }));
      return;
    }

    handleStatusChange(otpModal.booking.id, otpModal.targetStatus);
    setOtpModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleRejectPrompt = (bookingId: string) => {
    const reason = window.prompt(
      language === 'hi' ? 'अस्वीकार करने का कारण दर्ज करें:' : 'Please enter the reason for rejection:',
      language === 'hi' ? 'ट्रैक्टर अन्य खेत पर व्यस्त है' : 'Tractor is currently unavailable'
    );
    if (reason !== null) {
      handleStatusChange(bookingId, 'rejected', reason);
    }
  };

  const filtered = bookings.filter((b) => {
    if (filterTab === 'pending') return b.status === 'pending';
    if (filterTab === 'active') return b.status === 'confirmed' || b.status === 'in_progress';
    if (filterTab === 'completed') return b.status === 'completed';
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-8 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/owner/dashboard"
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-emerald-800"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{language === 'hi' ? 'मालिक डैशबोर्ड' : 'Owner Dashboard'}</span>
          </Link>
          <span className="text-xs font-bold text-slate-400">
            {bookings.length} {language === 'hi' ? 'कुल अनुरोध' : 'Total Requests'}
          </span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarCheck className="w-7 h-7 text-amber-600" />
            <span>{language === 'hi' ? 'बुकिंग अनुरोध प्रबंधन' : 'Manage Booking Requests'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'hi'
              ? 'किसानों से आए किराए के अनुरोधों को स्वीकार या अस्वीकार करें और काम की प्रगति अपडेट करें।'
              : 'Accept or decline farmer rental requests, start field jobs, and complete transactions.'}
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 p-1 bg-white rounded-2xl border border-slate-200/80 shadow-sm max-w-lg">
          {[
            { id: 'all', label: language === 'hi' ? 'सभी (All)' : 'All' },
            { id: 'pending', label: language === 'hi' ? 'लंबित (Pending)' : 'Pending' },
            { id: 'active', label: language === 'hi' ? 'सक्रिय (Active)' : 'Active' },
            { id: 'completed', label: language === 'hi' ? 'पूर्ण (Completed)' : 'Completed' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id as typeof filterTab)}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                filterTab === tab.id
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Requests List */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
            <p className="text-xs sm:text-sm text-slate-500">
              {language === 'hi' ? 'इस श्रेणी में कोई बुकिंग अनुरोध नहीं है।' : 'No booking requests found in this view.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400">ID: #{b.id.slice(-6)}</span>
                    <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                      {b.farmer_name} • {b.tractor?.brand} {b.tractor?.model}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      📞 {b.farmer_phone} ({b.farmer_village})
                    </p>
                  </div>

                  <div className="self-start sm:self-auto sm:text-right">
                    <StatusBadge status={b.status} />
                    <span className="text-base font-black text-emerald-700 block mt-1">
                      {formatCurrency(b.total_amount)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-2xl text-xs text-slate-600">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('booking.date')}</span>
                    <span className="font-bold text-slate-800">{formatDate(b.work_date, language)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('booking.time')}</span>
                    <span className="font-bold text-slate-800">{b.start_time} ({b.duration_hours}h)</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">{language === 'hi' ? 'ड्राइवर' : 'Driver'}</span>
                    <span className="font-bold text-slate-800">{b.with_driver ? 'हाँ (Yes)' : 'सेल्फ-ड्राइव'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">{language === 'hi' ? 'भुगतान तरीका' : 'Payment'}</span>
                    <span className="font-bold text-slate-800 uppercase">{b.payment_method} ({b.payment_status})</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-xs text-slate-600">
                    <span>📍 {b.work_location}</span>
                    {b.implements_requested.length > 0 && (
                      <span className="ml-2 text-emerald-800 font-semibold">
                        [उपकरण: {b.implements_requested.join(', ')}]
                      </span>
                    )}
                  </div>

                  {/* Contextual Owner Action Buttons */}
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${b.farmer_phone}`}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                      title="Call Farmer"
                    >
                      <Phone className="w-4 h-4" />
                    </a>

                    {b.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(b.id, 'confirmed')}
                          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-1"
                        >
                          <Check className="w-4 h-4" />
                          <span>{t('owner.accept')}</span>
                        </button>

                        <button
                          onClick={() => handleRejectPrompt(b.id)}
                          className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 font-bold text-xs rounded-xl flex items-center gap-1"
                        >
                          <X className="w-4 h-4" />
                          <span>{t('owner.reject')}</span>
                        </button>
                      </>
                    )}

                    {(b.status === 'confirmed' || b.status === 'in_progress') && (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleSharing(b.id)}
                          className={`px-3.5 py-2 font-black text-xs rounded-xl shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer ${
                            sharingBookingId === b.id
                              ? 'bg-red-600 hover:bg-red-700 text-white'
                              : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300'
                          }`}
                        >
                          <Radio className={`w-3.5 h-3.5 ${sharingBookingId === b.id ? 'animate-pulse' : ''}`} />
                          <span>
                            {sharingBookingId === b.id
                              ? language === 'hi'
                                ? 'GPS बंद करें'
                                : 'Stop Live GPS'
                              : language === 'hi'
                              ? '📍 लाइव GPS साझा करें'
                              : '📍 Share Live GPS'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setMapModal({ bookingId: b.id, defaultSimulate: false })}
                          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
                        >
                          <MapIcon className="w-3.5 h-3.5 text-[#F4C542]" />
                          <span>{language === 'hi' ? 'मैप देखें' : 'View Map'}</span>
                        </button>
                      </>
                    )}

                    {b.status === 'confirmed' && (
                      <button
                        onClick={() => handleOpenOtpModal(b, 'in_progress')}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-1.5"
                      >
                        <PlayCircle className="w-4 h-4 text-amber-300" />
                        <span>{language === 'hi' ? 'काम शुरू करें (OTP)' : 'Start Job (OTP)'}</span>
                      </button>
                    )}

                    {b.status === 'in_progress' && (
                      <button
                        onClick={() => handleOpenOtpModal(b, 'completed')}
                        className="px-4 py-2 bg-green-700 hover:bg-green-800 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-1.5"
                      >
                        <CheckCheck className="w-4 h-4 text-amber-300" />
                        <span>{language === 'hi' ? 'काम पूर्ण करें (OTP)' : 'Mark Completed (OTP)'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Real GPS Error / Permission Denied Notice with Demo Simulation Option */}
                {gpsError && gpsError.bookingId === b.id && (
                  <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>{language === 'hi' ? gpsError.messageHi : gpsError.messageEn}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMapModal({ bookingId: b.id, defaultSimulate: true })}
                      className="px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-xl text-[11px] shrink-0 cursor-pointer"
                    >
                      {language === 'hi' ? 'डेमो सिमुलेशन चलाएं' : 'Open Demo Simulation'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* OTP Verification Modal */}
      {otpModal.isOpen && otpModal.booking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  otpModal.targetStatus === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    {otpModal.targetStatus === 'in_progress'
                      ? (language === 'hi' ? 'खेत पर काम शुरू OTP' : 'Start Work Verification')
                      : (language === 'hi' ? 'काम समाप्ति OTP' : 'Work Completion Verification')}
                  </h3>
                  <span className="text-[11px] text-slate-500 font-medium">
                    ID: #{otpModal.booking.id.slice(-6)} • {otpModal.booking.farmer_name}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOtpModal(prev => ({ ...prev, isOpen: false }))}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {otpModal.targetStatus === 'in_progress'
                ? (language === 'hi'
                    ? 'खेत पर पहुंचने के बाद किसान से 4-अंकीय Start OTP प्राप्त करके यहाँ दर्ज करें।'
                    : 'Enter the 4-digit Start OTP provided by the farmer upon reaching their field.')
                : (language === 'hi'
                    ? 'खेत का काम समाप्त होने पर किसान द्वारा दिया गया 4-अंकीय End OTP दर्ज करें।'
                    : 'Enter the 4-digit End OTP provided by the farmer once work is completed.')}
            </p>

            {otpModal.error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{otpModal.error}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 text-center">
                  {language === 'hi' ? '4-अंकीय OTP दर्ज करें' : 'Enter 4-Digit OTP'}
                </label>
                <input
                  type="text"
                  maxLength={4}
                  required
                  autoFocus
                  value={otpModal.enteredOtp}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    setOtpModal(prev => ({ ...prev, enteredOtp: val, error: null }));
                  }}
                  placeholder="• • • •"
                  className="w-full text-center text-3xl font-black font-mono tracking-widest py-3 px-4 bg-slate-50 border-2 border-slate-300 rounded-2xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 focus:outline-none text-slate-900"
                />
              </div>

              {/* Quick Demo Helper */}
              <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-2.5 flex items-center justify-between text-xs">
                <span className="text-[11px] text-amber-900 font-medium">
                  {language === 'hi' ? 'डेमो किसान OTP:' : 'Farmer Demo OTP:'} <strong className="font-mono text-amber-950 font-bold">{otpModal.expectedOtp}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setOtpModal(prev => ({ ...prev, enteredOtp: prev.expectedOtp, error: null }))}
                  className="text-[11px] font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer"
                >
                  {language === 'hi' ? 'ऑटो-भरें' : 'Auto-fill'}
                </button>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setOtpModal(prev => ({ ...prev, isOpen: false }))}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-300" />
                  <span>
                    {otpModal.targetStatus === 'in_progress'
                      ? (language === 'hi' ? 'सत्यापित कर शुरू करें' : 'Verify & Start')
                      : (language === 'hi' ? 'सत्यापित कर पूर्ण करें' : 'Verify & Complete')}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Live Tracking Map Modal */}
      {mapModal && (
        <LiveTrackingModal
          bookingId={mapModal.bookingId}
          isOpen={!!mapModal}
          defaultSimulate={mapModal.defaultSimulate}
          onClose={() => setMapModal(null)}
        />
      )}
    </div>
  );
};
