import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Booking, UserProfile } from '@/types/database';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import {
  ShieldAlert,
  Users,
  Tractor,
  CalendarCheck,
  Banknote,
  XCircle,
  Search,
  Filter,
  X,
  Clock,
  MapPin,
  Phone,
  Eye,
  AlertTriangle
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'listings' | 'bookings' | 'users'>('listings');

  // Dynamic store data with state for reactive updates
  const [tractorsList, setTractorsList] = useState(() => AgritracStore.getTractors());
  const [bookingsList, setBookingsList] = useState<Booking[]>(() => AgritracStore.getBookings());
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>(() => AgritracStore.getAllProfiles());
  const [selectedFarmerForAudit, setSelectedFarmerForAudit] = useState<UserProfile | null>(null);

  const handleAdminReactivateFarmer = (farmerId: string) => {
    const res = AgritracStore.reactivateFarmerAccount(farmerId);
    if (res.success && res.user) {
      const updated = AgritracStore.getAllProfiles();
      setAllProfiles(updated);
      setSelectedFarmerForAudit(res.user);
    }
  };

  // Search & filter states for Bookings
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<
    'all' | 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
  >('all');

  // Selected Booking for Ride Details Modal
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [adminCancelReason, setAdminCancelReason] = useState('');
  const [showAdminCancelConfirm, setShowAdminCancelConfirm] = useState(false);

  // Platform Metrics
  const totalGMV = bookingsList.reduce((sum, b) => sum + b.total_amount, 0);
  const totalPlatformFees = bookingsList.reduce((sum, b) => sum + b.service_fee, 0);

  const activeRidesCount = bookingsList.filter((b) =>
    ['pending', 'confirmed', 'in_progress'].includes(b.status)
  ).length;
  const completedRidesCount = bookingsList.filter((b) => b.status === 'completed').length;
  const cancelledRidesCount = bookingsList.filter((b) => b.status === 'cancelled').length;

  // Filtered Bookings calculation
  const filteredBookings = bookingsList.filter((b) => {
    const matchesStatus = bookingStatusFilter === 'all' || b.status === bookingStatusFilter;
    const q = bookingSearch.toLowerCase().trim();
    if (!q) return matchesStatus;

    const tractorName = `${b.tractor?.brand || ''} ${b.tractor?.model || ''}`.toLowerCase();
    const farmerName = (b.farmer_name || '').toLowerCase();
    const ownerName = (b.tractor?.owner_name || '').toLowerCase();
    const loc = (b.work_location || '').toLowerCase();
    const idMatch = b.id.toLowerCase().includes(q);

    return (
      matchesStatus &&
      (farmerName.includes(q) ||
        ownerName.includes(q) ||
        tractorName.includes(q) ||
        loc.includes(q) ||
        idMatch)
    );
  });

  const handleToggleTractorStatus = (
    tractorId: string,
    newStatus: 'active' | 'paused' | 'rejected'
  ) => {
    const target = AgritracStore.getTractorById(tractorId);
    if (target) {
      target.status = newStatus;
      AgritracStore.saveTractor(target, user);
      setTractorsList(AgritracStore.getTractors());
    }
  };

  const handleAdminCancelBooking = () => {
    if (!selectedBooking) return;
    const reason =
      adminCancelReason ||
      (language === 'hi'
        ? 'प्रशासक द्वारा निरस्त (Dispute / Admin Resolution)'
        : 'Administrative Cancellation / Dispute resolution');

    const res = AgritracStore.updateBookingStatus(
      selectedBooking.id,
      'cancelled',
      reason,
      'AgriTrac Platform Admin'
    );

    if (res.success && res.booking) {
      const updatedList = AgritracStore.getBookings();
      setBookingsList(updatedList);
      setSelectedBooking(res.booking);
      setShowAdminCancelConfirm(false);
      setAdminCancelReason('');
    } else {
      alert(res.error || 'Failed to cancel');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-8 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Admin Header */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-bold mb-2 border border-blue-500/30">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>AgriTrac Central Administration</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {t('dashboard.adminDashboard')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {language === 'hi'
                ? 'उपयोगकर्ता खाते, ट्रैक्टर लिस्टिंग अनुमोदन, राइड्स निगरानी, रद्दीकरण ऑडिट एवं राजस्व रिकॉर्ड।'
                : 'Account governance, tractor listings moderation, rides monitoring, cancellation audit, and revenue analytics.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-mono text-emerald-400 border border-slate-700">
              ● System Status: Healthy (Demo Mode)
            </span>
          </div>
        </div>

        {/* 4 Primary Platform KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {language === 'hi' ? 'कुल उपयोगकर्ता' : 'Total Users'}
              </span>
              <Users className="w-4 h-4 text-emerald-700" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-slate-900 block mt-2">
              {allProfiles.length}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">
              {allProfiles.filter((p) => p.role === 'farmer').length} Farmers •{' '}
              {allProfiles.filter((p) => p.role === 'owner').length} Owners
            </span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {language === 'hi' ? 'सूचीबद्ध ट्रैक्टर' : 'Listed Tractors'}
              </span>
              <Tractor className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-slate-900 block mt-2">
              {tractorsList.length}
            </span>
            <span className="text-[10px] text-emerald-600 font-bold mt-0.5 block">
              {tractorsList.filter((t) => t.status === 'active').length} Verified & Active
            </span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {language === 'hi' ? 'कुल राइड्स / बुकिंग्स' : 'Total Rides'}
              </span>
              <CalendarCheck className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-slate-900 block mt-2">
              {bookingsList.length}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">
              {activeRidesCount} Active • {completedRidesCount} Done • {cancelledRidesCount} Cancelled
            </span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {language === 'hi' ? 'कुल सकल मूल्य (GMV)' : 'Platform Gross GMV'}
              </span>
              <Banknote className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-emerald-700 block mt-2">
              {formatCurrency(totalGMV)}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">
              Platform Fee: {formatCurrency(totalPlatformFees)}
            </span>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex gap-2 p-1 bg-white rounded-2xl border border-slate-200 shadow-sm max-w-lg">
          {[
            {
              id: 'listings',
              label: language === 'hi' ? 'ट्रैक्टर लिस्टिंग (Tractors)' : 'Tractor Listings',
            },
            {
              id: 'bookings',
              label: language === 'hi' ? 'सभी राइड्स (All Rides)' : 'All Rides & Bookings',
            },
            {
              id: 'users',
              label: language === 'hi' ? 'उपयोगकर्ता (Users)' : 'Users Directory',
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Tractor Listings Governance */}
        {activeTab === 'listings' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h2 className="text-base font-black text-slate-900">
                {language === 'hi'
                  ? 'ट्रैक्टर सत्यापन एवं लिस्टिंग प्रबंधन'
                  : 'Tractor Listings Moderation'}
              </h2>
              <span className="text-xs text-slate-500 font-semibold">
                {tractorsList.length} tractors listed on platform
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-bold">Tractor</th>
                    <th className="pb-3 font-bold">Owner</th>
                    <th className="pb-3 font-bold">Location</th>
                    <th className="pb-3 font-bold">Rate</th>
                    <th className="pb-3 font-bold">Status</th>
                    <th className="pb-3 font-bold text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tractorsList.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-bold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={t.images[0] || DEFAULT_TRACTOR_IMAGE}
                            alt={t.model}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                            }}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                          />
                          <div>
                            <div>
                              {t.brand} {t.model}
                            </div>
                            <span className="text-[11px] text-slate-500 font-normal">
                              {t.horsepower} HP
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-slate-700 font-medium">
                        <div>{t.owner_name}</div>
                        <span className="text-[10px] text-slate-400">{t.owner_phone}</span>
                      </td>
                      <td className="py-3 text-slate-600">
                        {t.location_village}, {t.district}
                      </td>
                      <td className="py-3 font-bold text-emerald-800">
                        {formatCurrency(t.hourly_rate)}/hr
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            t.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          {t.status !== 'active' && (
                            <button
                              onClick={() => handleToggleTractorStatus(t.id, 'active')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          {t.status === 'active' && (
                            <button
                              onClick={() => handleToggleTractorStatus(t.id, 'paused')}
                              className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold rounded-lg text-[11px] cursor-pointer"
                            >
                              Pause
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Complete Ride Records & Bookings Governance */}
        {activeTab === 'bookings' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
            {/* Header & Subtitle */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  {language === 'hi' ? 'सभी राइड्स एवं बुकिंग रिकॉर्ड्स' : 'All Rides & Booking Records'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'hi'
                    ? 'किसानों और ट्रैक्टर मालिकों के सभी राइड्स, स्थिति, 2-घंटे रद्दीकरण ऑडिट और वित्तीय विवरण।'
                    : 'Central ledger of all farmer-owner rides, status progression, 2-hour cancellation audit, and billing.'}
                </p>
              </div>

              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
                {filteredBookings.length} of {bookingsList.length} Rides
              </span>
            </div>

            {/* Ride Status Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => setBookingStatusFilter('all')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  bookingStatusFilter === 'all'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                <span className="text-[10px] uppercase font-extrabold tracking-wider opacity-70 block">
                  {language === 'hi' ? 'कुल राइड्स' : 'Total Rides'}
                </span>
                <span className="text-xl font-black block mt-1">{bookingsList.length}</span>
              </button>

              <button
                onClick={() => setBookingStatusFilter('confirmed')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  bookingStatusFilter === 'confirmed'
                    ? 'bg-emerald-800 text-white border-emerald-800 shadow-sm'
                    : 'bg-emerald-50 hover:bg-emerald-100/70 text-emerald-950 border-emerald-200'
                }`}
              >
                <span className="text-[10px] uppercase font-extrabold tracking-wider opacity-70 block">
                  {language === 'hi' ? 'सक्रिय / निर्धारित' : 'Active / Scheduled'}
                </span>
                <span className="text-xl font-black block mt-1">{activeRidesCount}</span>
              </button>

              <button
                onClick={() => setBookingStatusFilter('completed')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  bookingStatusFilter === 'completed'
                    ? 'bg-blue-800 text-white border-blue-800 shadow-sm'
                    : 'bg-blue-50 hover:bg-blue-100/70 text-blue-950 border-blue-200'
                }`}
              >
                <span className="text-[10px] uppercase font-extrabold tracking-wider opacity-70 block">
                  {language === 'hi' ? 'सम्पन्न राइड्स' : 'Completed'}
                </span>
                <span className="text-xl font-black block mt-1">{completedRidesCount}</span>
              </button>

              <button
                onClick={() => setBookingStatusFilter('cancelled')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  bookingStatusFilter === 'cancelled'
                    ? 'bg-red-800 text-white border-red-800 shadow-sm'
                    : 'bg-red-50 hover:bg-red-100/70 text-red-950 border-red-200'
                }`}
              >
                <span className="text-[10px] uppercase font-extrabold tracking-wider opacity-70 block">
                  {language === 'hi' ? 'रद्द राइड्स' : 'Cancelled Rides'}
                </span>
                <span className="text-xl font-black block mt-1">{cancelledRidesCount}</span>
              </button>
            </div>

            {/* Search and Filters Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder={
                    language === 'hi'
                      ? 'ID, किसान, मालिक, ट्रैक्टर मॉडल या गाँव से खोजें...'
                      : 'Search by Ride ID, Farmer, Owner, Tractor, or Village...'
                  }
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                {bookingSearch && (
                  <button
                    onClick={() => setBookingSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400 shrink-0" />
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value as any)}
                  className="py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="all">{language === 'hi' ? 'सभी स्थितियाँ' : 'All Statuses'}</option>
                  <option value="pending">{language === 'hi' ? 'प्रतीक्षारत (Pending)' : 'Pending'}</option>
                  <option value="confirmed">{language === 'hi' ? 'स्वीकृत (Confirmed)' : 'Confirmed'}</option>
                  <option value="in_progress">{language === 'hi' ? 'प्रगति पर (In Progress)' : 'In Progress'}</option>
                  <option value="completed">{language === 'hi' ? 'सम्पन्न (Completed)' : 'Completed'}</option>
                  <option value="cancelled">{language === 'hi' ? 'रद्द (Cancelled)' : 'Cancelled'}</option>
                </select>
              </div>
            </div>

            {/* Rides Records Table */}
            <div className="overflow-x-auto">
              {filteredBookings.length === 0 ? (
                <div className="py-12 text-center text-slate-500 space-y-2">
                  <CalendarCheck className="w-8 h-8 mx-auto text-slate-400 opacity-60" />
                  <p className="text-xs font-bold">
                    {language === 'hi' ? 'कोई राइड रिकॉर्ड नहीं मिला' : 'No ride records found matching filters'}
                  </p>
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                      <th className="pb-3 font-bold">Ride ID</th>
                      <th className="pb-3 font-bold">Farmer</th>
                      <th className="pb-3 font-bold">Tractor & Owner</th>
                      <th className="pb-3 font-bold">Field & Time</th>
                      <th className="pb-3 font-bold">Status</th>
                      <th className="pb-3 font-bold">Fare</th>
                      <th className="pb-3 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 font-mono font-bold text-slate-600">
                          #{b.id.slice(-6)}
                        </td>
                        <td className="py-3.5">
                          <div className="font-bold text-slate-900">{b.farmer_name}</div>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {b.farmer_phone}
                          </span>
                        </td>
                        <td className="py-3.5">
                          <div className="font-bold text-slate-900">
                            {b.tractor?.brand} {b.tractor?.model}
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {b.tractor?.owner_name || 'Owner'} ({b.tractor?.horsepower || '45'} HP)
                          </span>
                        </td>
                        <td className="py-3.5">
                          <div className="font-semibold text-slate-800">
                            {formatDate(b.work_date, language)} @ {b.start_time}
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {b.duration_hours} hrs • {b.work_location}
                          </span>
                        </td>
                        <td className="py-3.5">
                          <div className="space-y-1">
                            <StatusBadge status={b.status} />
                            {b.status === 'cancelled' && b.cancellation_reason && (
                              <p className="text-[10px] text-red-700 font-medium max-w-xs truncate">
                                <strong>Reason:</strong> {b.cancellation_reason}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5">
                          <div className="font-black text-emerald-800">
                            {formatCurrency(b.total_amount)}
                          </div>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">
                            {b.payment_method}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => setSelectedBooking(b)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-[#1F6B3B] text-slate-700 hover:text-white font-bold rounded-xl text-[11px] transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{language === 'hi' ? 'विवरण' : 'Details'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Registered Users Directory */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  {language === 'hi' ? 'पंजीकृत उपयोगकर्ता खाते व विश्वसनीयता ऑडिट' : 'Registered Users Directory & Reliability Audit'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'hi'
                    ? 'किसानों के रद्दीकरण काउंटर, निलंबन स्थिति एवं ऑडिट इतिहास का निरीक्षण करें।'
                    : 'Inspect farmer consecutive cancellation counts, suspension states, and cancellation history.'}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-bold">Name</th>
                    <th className="pb-3 font-bold">Phone</th>
                    <th className="pb-3 font-bold">Role</th>
                    <th className="pb-3 font-bold">Location</th>
                    <th className="pb-3 font-bold">Cancellations</th>
                    <th className="pb-3 font-bold">Status</th>
                    <th className="pb-3 font-bold text-right">Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allProfiles.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-bold text-slate-900">{p.full_name}</td>
                      <td className="py-3 text-slate-600 font-mono">{p.phone}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            p.role === 'owner'
                              ? 'bg-amber-100 text-amber-900'
                              : p.role === 'admin'
                              ? 'bg-blue-100 text-blue-900'
                              : 'bg-emerald-100 text-emerald-900'
                          }`}
                        >
                          {p.role}
                        </span>
                      </td>
                      <td className="py-3 text-slate-600">
                        {p.village}, {p.district}
                      </td>
                      <td className="py-3 font-mono">
                        {p.role === 'farmer' ? (
                          <span
                            className={`font-bold px-2 py-0.5 rounded-md ${
                              (p.consecutive_cancellations || 0) >= 5
                                ? 'bg-red-100 text-red-700 font-black'
                                : (p.consecutive_cancellations || 0) > 0
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {p.consecutive_cancellations || 0} / 5
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3">
                        {p.is_suspended ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-100 text-red-700 border border-red-200 flex items-center gap-1 w-fit">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                            Suspended
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            ✓ Active
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        {p.role === 'farmer' ? (
                          <button
                            onClick={() => setSelectedFarmerForAudit(p)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-[#1F6B3B] text-slate-700 hover:text-white font-bold rounded-xl text-[11px] transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{language === 'hi' ? 'ऑडिट / विवरण' : 'Audit / Inspect'}</span>
                          </button>
                        ) : (
                          <span className="text-slate-400 font-mono text-[11px]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* RIDE DETAILS & CANCELLATION AUDIT MODAL */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-sm text-slate-500">
                    #{selectedBooking.id.slice(-6)}
                  </span>
                  <StatusBadge status={selectedBooking.status} />
                </div>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  {language === 'hi' ? 'राइड विवरण एवं ऑडिट रिकॉर्ड' : 'Ride Record & Audit Log'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setSelectedBooking(null);
                  setShowAdminCancelConfirm(false);
                }}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cancellation Notice if Cancelled */}
            {selectedBooking.status === 'cancelled' && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-950 space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-bold text-red-900">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-red-600" />
                    <span>{language === 'hi' ? 'रद्दीकरण ऑडिट रिकॉर्ड' : 'Cancellation Audit Trail'}</span>
                  </div>
                  {selectedBooking.cancellation_fee !== undefined && (
                    <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-800 font-mono font-bold">
                      Fee: {formatCurrency(selectedBooking.cancellation_fee)}
                    </span>
                  )}
                </div>
                <p className="text-red-900">
                  <strong>{language === 'hi' ? 'कारण: ' : 'Reason: '}</strong>
                  {selectedBooking.cancellation_reason || 'N/A'}
                </p>
                <p className="text-red-700 text-[11px]">
                  <strong>{language === 'hi' ? 'रद्दकर्ता: ' : 'Cancelled By: '}</strong>
                  {selectedBooking.cancelled_by || 'Unknown'} •{' '}
                  {selectedBooking.cancelled_at
                    ? formatDateTime(selectedBooking.cancelled_at, language)
                    : 'Recorded'}
                </p>
              </div>
            )}

            {/* 2-Column Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* Farmer & Location */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  {language === 'hi' ? 'किसान व स्थान' : 'Farmer & Location'}
                </span>
                <p className="font-bold text-slate-900 text-sm">{selectedBooking.farmer_name}</p>
                <p className="text-slate-600 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="font-mono">{selectedBooking.farmer_phone}</span>
                </p>
                {(() => {
                  const farmerProfile = allProfiles.find(p => p.id === selectedBooking.farmer_id);
                  if (farmerProfile) {
                    return (
                      <div className="pt-1 flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] text-slate-500 font-bold">Reliability Counter:</span>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                          (farmerProfile.consecutive_cancellations || 0) >= 5
                            ? 'bg-red-100 text-red-700'
                            : 'bg-slate-200 text-slate-800'
                        }`}>
                          {farmerProfile.consecutive_cancellations || 0} / 5 cancellations
                        </span>
                        {farmerProfile.is_suspended && (
                          <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                            (Suspended)
                          </span>
                        )}
                      </div>
                    );
                  }
                  return null;
                })()}
                <p className="text-slate-600 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{selectedBooking.work_location}</span>
                </p>
                {selectedBooking.farmer_notes && (
                  <p className="text-slate-500 italic pt-1">"{selectedBooking.farmer_notes}"</p>
                )}
              </div>

              {/* Tractor & Owner */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  {language === 'hi' ? 'ट्रैक्टर एवं मालिक' : 'Tractor & Owner'}
                </span>
                <div className="flex items-center gap-2">
                  <img
                    src={selectedBooking.tractor?.images[0] || DEFAULT_TRACTOR_IMAGE}
                    alt={selectedBooking.tractor?.model}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                    }}
                    className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <h5 className="font-bold text-slate-900">
                      {selectedBooking.tractor?.brand} {selectedBooking.tractor?.model}
                    </h5>
                    <span className="text-[10px] text-slate-500">
                      {selectedBooking.tractor?.horsepower} HP • {formatCurrency(selectedBooking.tractor?.hourly_rate || 0)}/hr
                    </span>
                  </div>
                </div>
                <p className="text-slate-700 pt-1">
                  <strong>{language === 'hi' ? 'मालिक: ' : 'Owner: '}</strong>
                  {selectedBooking.tractor?.owner_name}
                </p>
                <p className="text-slate-600 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="font-mono">{selectedBooking.tractor?.owner_phone}</span>
                </p>
              </div>

              {/* Work Schedule */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  {language === 'hi' ? 'कार्य समय व उपकरण' : 'Schedule & Implements'}
                </span>
                <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <CalendarCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>
                    {formatDate(selectedBooking.work_date, language)} @ {selectedBooking.start_time}
                  </span>
                </p>
                <p className="text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-700" />
                  <span>
                    {selectedBooking.duration_hours} hours{' '}
                    {selectedBooking.with_driver ? '(Driver Included)' : '(Self Drive)'}
                  </span>
                </p>
                {selectedBooking.implements_requested.length > 0 && (
                  <p className="text-slate-600">
                    <strong>{language === 'hi' ? 'उपकरण: ' : 'Implements: '}</strong>
                    {selectedBooking.implements_requested.join(', ')}
                  </p>
                )}
              </div>

              {/* Fare Itemization */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  {language === 'hi' ? 'किराया हिसाब (Settlement)' : 'Fare Breakdown'}
                </span>
                <div className="flex justify-between text-slate-600">
                  <span>Base Rental:</span>
                  <span className="font-bold text-slate-900">
                    {formatCurrency(selectedBooking.base_rental_amount)}
                  </span>
                </div>
                {selectedBooking.driver_charges > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Driver Fee:</span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(selectedBooking.driver_charges)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Service Fee:</span>
                  <span className="font-bold text-slate-900">
                    {formatCurrency(selectedBooking.service_fee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-slate-900">
                  <span>Total Amount:</span>
                  <span className="text-emerald-800 text-sm">
                    {formatCurrency(selectedBooking.total_amount)}
                  </span>
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase pt-0.5">
                  Payment Mode: {selectedBooking.payment_method}
                </div>
              </div>
            </div>

            {/* Admin Override Actions */}
            {['pending', 'confirmed', 'in_progress'].includes(selectedBooking.status) && (
              <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    <span>
                      {language === 'hi'
                        ? 'प्रशासक हस्तक्षेप / रद्दीकरण अधिकार'
                        : 'Admin Emergency / Cancellation Authority'}
                    </span>
                  </div>

                  {!showAdminCancelConfirm && (
                    <button
                      onClick={() => setShowAdminCancelConfirm(true)}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      {language === 'hi' ? 'प्रशासक द्वारा रद्द करें' : 'Admin Cancel Ride'}
                    </button>
                  )}
                </div>

                {showAdminCancelConfirm && (
                  <div className="space-y-2 pt-2 border-t border-amber-200">
                    <label className="block text-xs font-bold text-slate-700">
                      {language === 'hi'
                        ? 'प्रशासकीय रद्दीकरण कारण दर्ज करें:'
                        : 'Administrative Reason for Cancellation:'}
                    </label>
                    <input
                      type="text"
                      value={adminCancelReason}
                      onChange={(e) => setAdminCancelReason(e.target.value)}
                      placeholder={
                        language === 'hi'
                          ? 'उदा. विवाद समाधान, सुरक्षा नियम, या मशीन खराबी...'
                          : 'e.g. Dispute resolution, owner machine breakdown, or policy issue...'
                      }
                      className="w-full text-xs font-medium p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:outline-none"
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setShowAdminCancelConfirm(false)}
                        className="px-3 py-1.5 bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleAdminCancelBooking}
                        className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow cursor-pointer"
                      >
                        Confirm Admin Cancellation
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  setSelectedBooking(null);
                  setShowAdminCancelConfirm(false);
                }}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FARMER RELIABILITY AUDIT & DEMO REACTIVATION MODAL */}
      {selectedFarmerForAudit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6 border border-slate-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-400">
                    ID: {selectedFarmerForAudit.id}
                  </span>
                  {selectedFarmerForAudit.is_suspended ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-red-100 text-red-800 border border-red-200">
                      ● Account Suspended
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      ✓ Account Active
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  {language === 'hi' ? 'किसान विश्वसनीयता व रद्दीकरण ऑडिट' : 'Farmer Reliability & Suspension Audit'}
                </h3>
              </div>
              <button
                onClick={() => setSelectedFarmerForAudit(null)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile & Counter Summary Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Farmer Details
                </span>
                <p className="font-extrabold text-slate-900 text-sm">{selectedFarmerForAudit.full_name}</p>
                <p className="text-slate-600 font-mono text-[11px]">{selectedFarmerForAudit.phone}</p>
                <p className="text-slate-500 text-[11px]">{selectedFarmerForAudit.village}, {selectedFarmerForAudit.district}</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Consecutive Cancellations
                </span>
                <span className={`text-2xl font-black block mt-0.5 ${
                  (selectedFarmerForAudit.consecutive_cancellations || 0) >= 5 ? 'text-red-600' : 'text-slate-900'
                }`}>
                  {selectedFarmerForAudit.consecutive_cancellations || 0} / 5
                </span>
                <span className="text-[10px] text-slate-500 block">
                  {(selectedFarmerForAudit.consecutive_cancellations || 0) >= 5
                    ? 'Limit reached (Suspension active)'
                    : `${5 - (selectedFarmerForAudit.consecutive_cancellations || 0)} cancellations remaining before suspension`}
                </span>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Reliability Status
                </span>
                <span className={`text-sm font-black block mt-1 ${
                  selectedFarmerForAudit.is_suspended ? 'text-red-700' : 'text-emerald-700'
                }`}>
                  {selectedFarmerForAudit.is_suspended ? 'Suspended (Policy Breach)' : 'Good Standing'}
                </span>
                {selectedFarmerForAudit.reactivated_at && (
                  <span className="text-[10px] text-emerald-700 block">
                    Reactivated: {formatDateTime(selectedFarmerForAudit.reactivated_at, language)}
                  </span>
                )}
              </div>
            </div>

            {/* Suspension Notice & Admin Reactivation Control */}
            {selectedFarmerForAudit.is_suspended && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-red-950">
                      Suspension Policy Triggered (5 Consecutive Cancellations)
                    </h5>
                    <p className="text-red-800 text-[11px] leading-relaxed">
                      {selectedFarmerForAudit.suspension_reason ||
                        'Your account has been suspended due to 5 consecutive ride cancellations.'}
                    </p>
                    {selectedFarmerForAudit.suspended_at && (
                      <p className="text-red-700 text-[10px]">
                        Suspended at: {formatDateTime(selectedFarmerForAudit.suspended_at, language)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-red-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-[11px] text-red-900 font-medium">
                    Demo Reactivation Fee: <strong>₹299 (Simulated)</strong>
                  </div>
                  <button
                    onClick={() => handleAdminReactivateFarmer(selectedFarmerForAudit.id)}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow cursor-pointer transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Reactivate Demo Account (Reset Counter to 0)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Cancellation History Log Table */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">
                Farmer Cancellation Audit Log ({selectedFarmerForAudit.cancellation_history?.length || 0})
              </h4>

              {(!selectedFarmerForAudit.cancellation_history ||
                selectedFarmerForAudit.cancellation_history.length === 0) ? (
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                  No recorded qualifying cancellations for this farmer account.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                        <th className="py-2.5 px-3 font-bold">Booking ID</th>
                        <th className="py-2.5 px-3 font-bold">Cancelled At</th>
                        <th className="py-2.5 px-3 font-bold">Reason</th>
                        <th className="py-2.5 px-3 font-bold">Fee Charged</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedFarmerForAudit.cancellation_history.map((hist, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                            #{hist.booking_id.slice(-6)}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">
                            {formatDateTime(hist.cancelled_at, language)}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 font-medium">
                            {hist.reason || 'Farmer initiated cancellation'}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold">
                            {hist.fee_applied && hist.fee_applied > 0 ? (
                              <span className="text-red-700">₹{hist.fee_applied}</span>
                            ) : (
                              <span className="text-emerald-700">₹0 (Free)</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedFarmerForAudit(null)}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Close Audit Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
