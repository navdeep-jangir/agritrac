import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import { useOwnerGpsSharing } from '@/hooks/useOwnerGpsSharing';
import { LiveTrackingModal } from '@/components/booking/LiveTrackingModal';
import {
  Tractor,
  CalendarCheck,
  PlusCircle,
  ArrowRight,
  Check,
  X,
  Sparkles,
  Radio,
  Map as MapIcon,
  AlertCircle
} from 'lucide-react';

export const OwnerDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const ownerId = user?.id || 'user-owner-1';
  const myTractors = AgritracStore.getOwnerTractors(ownerId);
  const [myBookings, setMyBookings] = useState(() => AgritracStore.getOwnerBookings(ownerId));
  const [mapModal, setMapModal] = useState<{ bookingId: string; defaultSimulate: boolean } | null>(null);

  const { sharingBookingId, gpsError, toggleSharing } = useOwnerGpsSharing(
    myBookings,
    () => setMyBookings(AgritracStore.getOwnerBookings(ownerId))
  );

  const pendingRequests = myBookings.filter(b => b.status === 'pending');
  const activeJobs = myBookings.filter(b => b.status === 'confirmed' || b.status === 'in_progress');
  const completedJobs = myBookings.filter(b => b.status === 'completed');

  const totalEarnings = completedJobs.reduce((sum, b) => sum + b.total_amount, 0);

  const handleAccept = (bookingId: string) => {
    const res = AgritracStore.updateBookingStatus(bookingId, 'confirmed');
    if (res.success) {
      window.location.reload();
    } else {
      alert(res.error || 'Failed to accept booking');
    }
  };

  const handleReject = (bookingId: string) => {
    const reason = window.prompt(
      language === 'hi' ? 'अस्वीकार करने का कारण दर्ज करें:' : 'Enter reason for rejection:',
      language === 'hi' ? 'ट्रैक्टर इस स्लॉट पर उपलब्ध नहीं है' : 'Tractor is busy in another field'
    );
    if (reason !== null) {
      const res = AgritracStore.updateBookingStatus(bookingId, 'rejected', reason);
      if (res.success) {
        window.location.reload();
      } else {
        alert(res.error || 'Failed to reject booking');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] pb-24 lg:pb-16">
      {/* Top Banner */}
      <div className="bg-[#12452A] text-white pt-8 pb-16 px-4 sm:px-6 lg:px-8 border-b border-emerald-950">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-xs font-bold mb-2 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'सत्यापित ट्रैक्टर मालिक' : 'Verified Machine Owner'}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              {language === 'hi' ? `राम राम, ${user?.full_name || 'मालिक साथी'}!` : `Welcome, ${user?.full_name || 'Owner'}!`}
            </h1>

            <p className="mt-1 text-xs sm:text-sm text-emerald-200">
              📍 {user?.village || 'निसिंग'}, {user?.district || 'करनाल'} • {myTractors.length} {language === 'hi' ? 'ट्रैक्टर पंजीकृत' : 'Tractors Registered'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/owner/tractors/new"
              className="py-3 px-5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-2xl text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('owner.addNewTractor')}</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 space-y-10">
        {/* Earnings & Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">{t('owner.totalEarnings')}</span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-700 block mt-1">{formatCurrency(totalEarnings)}</span>
            <span className="text-[10px] text-slate-400 mt-0.5 block">{language === 'hi' ? 'पूरे किए गए काम' : 'Completed bookings'}</span>
          </div>

          <div className="border-t sm:border-t-0 sm:border-l border-slate-100 pt-3 sm:pt-0 sm:pl-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">{language === 'hi' ? 'नए बुकिंग अनुरोध' : 'Pending Requests'}</span>
            <span className="text-2xl sm:text-3xl font-black text-amber-600 block mt-1">{pendingRequests.length}</span>
            <span className="text-[10px] text-slate-400 mt-0.5 block">{language === 'hi' ? 'स्वीकृति की प्रतीक्षा' : 'Action needed'}</span>
          </div>

          <div className="border-t sm:border-t-0 sm:border-l border-slate-100 pt-3 sm:pt-0 sm:pl-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">{language === 'hi' ? 'सक्रिय काम' : 'Active Jobs'}</span>
            <span className="text-2xl sm:text-3xl font-black text-blue-600 block mt-1">{activeJobs.length}</span>
            <span className="text-[10px] text-slate-400 mt-0.5 block">{language === 'hi' ? 'कन्फर्म या चालू' : 'Scheduled / Working'}</span>
          </div>

          <div className="border-t sm:border-t-0 sm:border-l border-slate-100 pt-3 sm:pt-0 sm:pl-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">{t('owner.activeListings')}</span>
            <span className="text-2xl sm:text-3xl font-black text-slate-900 block mt-1">{myTractors.length}</span>
            <span className="text-[10px] text-slate-400 mt-0.5 block">{language === 'hi' ? 'किराए पर उपलब्ध' : 'Machines online'}</span>
          </div>
        </div>

        {/* 1. Pending Booking Requests (Requires Action) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-2">
              <CalendarCheck className="w-6 h-6 text-amber-600" />
              <span>{language === 'hi' ? 'नए बुकिंग अनुरोध (Action Required)' : 'New Booking Requests'}</span>
            </h2>
            <Link to="/owner/bookings" className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1">
              <span>{language === 'hi' ? 'सभी अनुरोध देखें' : 'View All'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 space-y-2">
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                {language === 'hi' ? 'अभी कोई नया लंबित अनुरोध नहीं है।' : 'No pending booking requests right now.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingRequests.map((b) => (
                <div key={b.id} className="bg-white rounded-3xl p-5 border border-amber-300 shadow-md space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                        New Request
                      </span>
                      <h3 className="font-black text-base text-slate-900 mt-1">
                        {b.farmer_name} • {b.tractor?.brand} {b.tractor?.model}
                      </h3>
                      <p className="text-xs text-slate-500">📞 {b.farmer_phone} ({b.farmer_village})</p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-emerald-700">{formatCurrency(b.total_amount)}</span>
                      <span className="text-[10px] text-slate-400 block">{b.payment_method.toUpperCase()}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">तारीख व समय:</span>
                      <span className="font-bold">{formatDate(b.work_date, language)} ({b.start_time})</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">अवधि:</span>
                      <span className="font-bold">{b.duration_hours} घंटे {b.with_driver ? '(ड्राइवर सहित)' : ''}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] text-slate-400 block font-semibold">खेत का स्थान:</span>
                      <span className="font-bold">{b.work_location}</span>
                    </div>
                  </div>

                  {/* Accept / Reject actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAccept(b.id)}
                      className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>{t('owner.accept')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReject(b.id)}
                      className="flex-1 py-2.5 bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                    >
                      <X className="w-4 h-4" />
                      <span>{t('owner.reject')}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 1.5 Active Jobs with Live GPS Sharing & Map */}
        {activeJobs.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                <Radio className="w-6 h-6 text-emerald-700" />
                <span>{language === 'hi' ? 'सक्रिय काम और लाइव GPS' : 'Active Jobs & Live GPS'}</span>
              </h2>
              <Link to="/owner/bookings" className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1">
                <span>{language === 'hi' ? 'OTP व बुकिंग प्रबंधन' : 'Manage OTP & Jobs'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeJobs.map((b) => (
                <div key={b.id} className="bg-white rounded-3xl p-5 border border-emerald-200 shadow-sm space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <StatusBadge status={b.status} />
                      <h3 className="font-black text-base text-slate-900 mt-1.5">
                        {b.farmer_name} • {b.tractor?.brand} {b.tractor?.model}
                      </h3>
                      <p className="text-xs text-slate-500">
                        📍 {b.work_location} • {formatDate(b.work_date, language)} ({b.start_time})
                      </p>
                    </div>
                    <span className="text-base font-black text-emerald-800">
                      {formatCurrency(b.total_amount)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => toggleSharing(b.id)}
                      className={`flex-1 py-2.5 px-3 font-black text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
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
                      className="py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <MapIcon className="w-3.5 h-3.5 text-[#F4C542]" />
                      <span>{language === 'hi' ? 'मैप देखें' : 'View Map'}</span>
                    </button>
                  </div>

                  {gpsError && gpsError.bookingId === b.id && (
                    <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex flex-col gap-2">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <span>{language === 'hi' ? gpsError.messageHi : gpsError.messageEn}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMapModal({ bookingId: b.id, defaultSimulate: true })}
                        className="self-start px-3 py-1 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-xl text-[11px] cursor-pointer"
                      >
                        {language === 'hi' ? 'डेमो सिमुलेशन चलाएं' : 'Open Demo Simulation'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. My Tractor Listings */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-2">
              <Tractor className="w-6 h-6 text-emerald-700" />
              <span>{t('owner.myTractors')}</span>
            </h2>
            <Link
              to="/owner/tractors/new"
              className="py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center gap-1"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{t('owner.addNewTractor')}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myTractors.map((tractor) => (
              <div
                key={tractor.id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm space-y-4 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-video rounded-2xl overflow-hidden bg-slate-100 mb-3 relative">
                    <img
                      src={(tractor.images && tractor.images[0]) || DEFAULT_TRACTOR_IMAGE}
                      alt={tractor.model}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                      }}
                    />
                    <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase">
                      {tractor.status}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                    {tractor.brand} {tractor.model}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tractor.horsepower} HP • {tractor.registration_number}
                  </p>

                  <div className="mt-3 flex items-baseline justify-between text-xs">
                    <span className="text-slate-500 font-medium">किराया:</span>
                    <span className="text-base font-black text-emerald-800">
                      {formatCurrency(tractor.hourly_rate)} / hr
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex gap-2">
                  <Link
                    to={`/owner/tractors/${tractor.id}/edit`}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl text-center transition-colors"
                  >
                    {language === 'hi' ? 'संपादित करें' : 'Edit Listing'}
                  </Link>

                  <Link
                    to={`/tractors/${tractor.id}`}
                    className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl text-center transition-colors"
                  >
                    {language === 'hi' ? 'देखें' : 'View'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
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
