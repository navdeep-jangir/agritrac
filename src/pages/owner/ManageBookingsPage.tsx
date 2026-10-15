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
  ChevronLeft
} from 'lucide-react';
import { BookingStatus } from '@/types/database';

export const ManageBookingsPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const ownerId = user?.id || 'user-owner-1';
  const [bookings, setBookings] = useState(() => AgritracStore.getOwnerBookings(ownerId));
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'active' | 'completed'>('all');

  const handleStatusChange = (bookingId: string, newStatus: BookingStatus, reason?: string) => {
    const res = AgritracStore.updateBookingStatus(bookingId, newStatus, reason);
    if (res.success) {
      setBookings(AgritracStore.getOwnerBookings(ownerId));
    } else {
      alert(res.error || 'Failed to update booking status');
    }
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

                    {b.status === 'confirmed' && (
                      <button
                        onClick={() => handleStatusChange(b.id, 'in_progress')}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-1"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>{language === 'hi' ? 'काम शुरू करें' : 'Start Job'}</span>
                      </button>
                    )}

                    {b.status === 'in_progress' && (
                      <button
                        onClick={() => handleStatusChange(b.id, 'completed')}
                        className="px-4 py-2 bg-green-700 hover:bg-green-800 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-1"
                      >
                        <CheckCheck className="w-4 h-4" />
                        <span>{language === 'hi' ? 'काम पूर्ण चिह्नित करें' : 'Mark Completed'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
