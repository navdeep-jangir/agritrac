import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Booking, BookingStatus, TractorListing, TractorStatus, UserProfile } from '@/types/database';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import {
  ShieldAlert,
  Users,
  Tractor,
  CalendarCheck,
  Banknote,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Filter,
  Check,
  X,
  Clock,
  MapPin,
  Phone,
  Eye,
  ShieldCheck,
  Info,
  ArrowLeft,
  RefreshCw,
  Trash2,
  UserX,
  UserCheck,
  Play
} from 'lucide-react';

interface AdminDashboardProps {
  isDemoMode?: boolean;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ isDemoMode = false }) => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'listings' | 'bookings' | 'users'>('listings');

  // Dynamic store data with state for reactive updates
  const [tractorsList, setTractorsList] = useState<TractorListing[]>(() => AgritracStore.getTractors());
  const [bookingsList, setBookingsList] = useState<Booking[]>(() => AgritracStore.getBookings());
  const [usersList, setUsersList] = useState<UserProfile[]>(() => AgritracStore.getAllProfiles());

  // Tractor Search & Filters
  const [tractorSearch, setTractorSearch] = useState('');
  const [tractorStatusFilter, setTractorStatusFilter] = useState<'all' | TractorStatus>('all');

  // Booking Search & Filters
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<
    'all' | 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
  >('all');

  // User Search & Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'farmer' | 'owner'>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');

  // Modals state
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [adminCancelReason, setAdminCancelReason] = useState('');
  const [showAdminCancelConfirm, setShowAdminCancelConfirm] = useState(false);

  const [deleteTractorModal, setDeleteTractorModal] = useState<TractorListing | null>(null);
  const [suspendUserModal, setSuspendUserModal] = useState<UserProfile | null>(null);
  const [inspectUserModal, setInspectUserModal] = useState<UserProfile | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);

  const [demoToast, setDemoToast] = useState<{ msg: string; type: 'success' | 'info' | 'warning' } | null>(null);

  const showNotice = (msg: string, type: 'success' | 'info' | 'warning' = 'info') => {
    setDemoToast({ msg, type });
    setTimeout(() => setDemoToast(null), 5000);
  };

  // Platform Metrics
  const totalGMV = bookingsList.reduce((sum, b) => sum + b.total_amount, 0);
  const totalPlatformFees = bookingsList.reduce((sum, b) => sum + b.service_fee, 0);

  const activeRidesCount = bookingsList.filter((b) =>
    ['pending', 'confirmed', 'in_progress'].includes(b.status)
  ).length;
  const completedRidesCount = bookingsList.filter((b) => b.status === 'completed').length;
  const cancelledRidesCount = bookingsList.filter((b) => b.status === 'cancelled').length;

  const pendingTractorsCount = tractorsList.filter((t) => t.status === 'pending_approval').length;
  const activeTractorsCount = tractorsList.filter((t) => t.status === 'active').length;

  const activeUsersCount = usersList.filter((u) => u.is_active !== false).length;
  const suspendedUsersCount = usersList.filter((u) => u.is_active === false).length;

  // Filtered Tractors
  const filteredTractors = tractorsList.filter((t) => {
    const matchesStatus = tractorStatusFilter === 'all' || t.status === tractorStatusFilter;
    const q = tractorSearch.toLowerCase().trim();
    if (!q) return matchesStatus;

    const brandModel = `${t.brand} ${t.model}`.toLowerCase();
    const ownerName = (t.owner_name || '').toLowerCase();
    const loc = `${t.location_village} ${t.district}`.toLowerCase();
    return matchesStatus && (brandModel.includes(q) || ownerName.includes(q) || loc.includes(q));
  });

  // Filtered Bookings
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

  // Filtered Users
  const filteredUsers = usersList.filter((u) => {
    const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    const isSuspended = u.is_active === false;
    const matchesStatus =
      userStatusFilter === 'all' ||
      (userStatusFilter === 'active' && !isSuspended) ||
      (userStatusFilter === 'suspended' && isSuspended);

    const q = userSearch.toLowerCase().trim();
    if (!q) return matchesRole && matchesStatus;

    const fullName = u.full_name.toLowerCase();
    const phone = u.phone.toLowerCase();
    const loc = `${u.village} ${u.district}`.toLowerCase();
    return matchesRole && matchesStatus && (fullName.includes(q) || phone.includes(q) || loc.includes(q));
  });

  // --- ACTIONS: TRACTORS ---
  const handleUpdateTractorStatus = (tractorId: string, newStatus: TractorStatus) => {
    const target = tractorsList.find((t) => t.id === tractorId);
    if (!target) return;

    const updated = { ...target, status: newStatus };
    const res = AgritracStore.saveTractor(updated, user, true);

    if (res.success) {
      const refreshed = AgritracStore.getTractors();
      setTractorsList(refreshed);
      const statusLabel =
        newStatus === 'active'
          ? 'Approved & Verified'
          : newStatus === 'paused'
          ? 'Paused / Suspended'
          : newStatus === 'rejected'
          ? 'Rejected'
          : 'Pending';
      showNotice(`Tractor ${target.brand} ${target.model} status updated to: ${statusLabel}.`, 'success');
    } else {
      showNotice(res.error || 'Failed to update tractor status', 'warning');
    }
  };

  const handleConfirmDeleteTractor = () => {
    if (!deleteTractorModal) return;
    const target = deleteTractorModal;
    AgritracStore.deleteTractor(target.id);
    const refreshed = AgritracStore.getTractors();
    setTractorsList(refreshed);
    setDeleteTractorModal(null);
    showNotice(`Tractor ${target.brand} ${target.model} deleted from listing catalog.`, 'warning');
  };

  // --- ACTIONS: BOOKINGS ---
  const handleAdminCancelBooking = () => {
    if (!selectedBooking) return;
    const reason =
      adminCancelReason.trim() ||
      (language === 'hi'
        ? 'प्रशासक द्वारा निरस्त (Dispute / Admin Resolution)'
        : 'Administrative Cancellation / Dispute resolution');

    const res = AgritracStore.updateBookingStatus(
      selectedBooking.id,
      'cancelled',
      reason,
      isDemoMode ? 'Demo Platform Admin' : 'AgriTrac Platform Admin',
      true
    );

    if (res.success && res.booking) {
      const refreshed = AgritracStore.getBookings();
      setBookingsList(refreshed);
      setSelectedBooking(res.booking);
      setShowAdminCancelConfirm(false);
      setAdminCancelReason('');
      showNotice(`Ride #${selectedBooking.id.slice(-6)} has been cancelled by Admin.`, 'warning');
    } else {
      showNotice(res.error || 'Failed to cancel booking', 'warning');
    }
  };

  const handleAdminAdvanceStatus = (newStatus: BookingStatus) => {
    if (!selectedBooking) return;
    const res = AgritracStore.updateBookingStatus(
      selectedBooking.id,
      newStatus,
      undefined,
      isDemoMode ? 'Demo Admin' : 'Admin',
      true
    );

    if (res.success && res.booking) {
      const refreshed = AgritracStore.getBookings();
      setBookingsList(refreshed);
      setSelectedBooking(res.booking);
      showNotice(`Ride #${selectedBooking.id.slice(-6)} status updated to ${newStatus.toUpperCase()}.`, 'success');
    } else {
      showNotice(res.error || 'Failed to advance status', 'warning');
    }
  };

  // --- ACTIONS: USERS ---
  const handleConfirmSuspendUser = () => {
    if (!suspendUserModal) return;
    const target = suspendUserModal;
    const res = AgritracStore.updateUserProfileById(target.id, { is_active: false });
    if (res) {
      const refreshed = AgritracStore.getAllProfiles();
      setUsersList(refreshed);
      setSuspendUserModal(null);
      if (inspectUserModal?.id === target.id) {
        setInspectUserModal(res);
      }
      showNotice(`User account ${target.full_name} has been suspended.`, 'warning');
    }
  };

  const handleReactivateUser = (target: UserProfile) => {
    const res = AgritracStore.updateUserProfileById(target.id, { is_active: true });
    if (res) {
      const refreshed = AgritracStore.getAllProfiles();
      setUsersList(refreshed);
      if (inspectUserModal?.id === target.id) {
        setInspectUserModal(res);
      }
      showNotice(`User account ${target.full_name} has been reactivated.`, 'success');
    }
  };

  // --- ACTIONS: RESET DEMO DATA ---
  const handleConfirmResetDemo = () => {
    AgritracStore.resetToDemo();
    const refreshedTractors = AgritracStore.getTractors();
    const refreshedBookings = AgritracStore.getBookings();
    const refreshedUsers = AgritracStore.getAllProfiles();

    setTractorsList(refreshedTractors);
    setBookingsList(refreshedBookings);
    setUsersList(refreshedUsers);
    setShowResetModal(false);
    showNotice(
      language === 'hi'
        ? 'सभी डेमो डेटा को बेसलाइन स्थिति में रीसेट कर दिया गया है। न्यू हॉलैंड 3630 TX पुनः स्वीकृति हेतु लंबित है।'
        : 'All demo data reset to baseline. Tractor #108 (New Holland 3630 TX) is restored to pending approval.',
      'info'
    );
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-8 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Clearly Labeled Demo Admin Mode Banner for Faculty Demonstration */}
        <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-emerald-950 text-white rounded-3xl p-5 border border-amber-500/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-amber-400" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[11px] uppercase tracking-wider">
                  DEMO — SAMPLE DATA ONLY
                </span>
                <span className="font-extrabold text-sm sm:text-base text-white">
                  Faculty Demonstration & Evaluation Mode
                </span>
              </div>
              <p className="text-xs text-amber-100/90 leading-relaxed max-w-2xl">
                {language === 'hi'
                  ? 'अकादमिक प्रस्तुति हेतु पूरी तरह सक्रिय एडमिन कंट्रोल। लिस्टिंग अनुमोदन, राइड निरस्तीकरण व उपयोगकर्ता प्रबंधन ब्राउज़र लोकल स्टोरेज (localStorage) में सुरक्षित रहते हैं।'
                  : 'Fully functional operations center for faculty review. Listing approvals, cancellations, and user moderation persist to browser local storage. Real production database remains protected.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
            <button
              onClick={() => setShowResetModal(true)}
              className="flex-1 md:flex-initial px-3.5 py-2.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-amber-400/30 cursor-pointer"
              title="Restore clean baseline dataset"
            >
              <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
              <span>Reset Demo Data</span>
            </button>

            <Link
              to="/"
              className="flex-1 md:flex-initial px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-white/20"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Exit Demo</span>
            </Link>
          </div>
        </div>

        {/* Dynamic feedback toast */}
        {demoToast && (
          <div
            className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between shadow-lg animate-in fade-in border-2 ${
              demoToast.type === 'success'
                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                : demoToast.type === 'warning'
                ? 'bg-amber-50 border-amber-500 text-amber-950'
                : 'bg-blue-50 border-blue-500 text-blue-950'
            }`}
          >
            <span className="flex items-center gap-2">
              {demoToast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : demoToast.type === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-blue-600 shrink-0" />
              )}
              <span>{demoToast.msg}</span>
            </span>
            <button
              onClick={() => setDemoToast(null)}
              className="text-slate-600 hover:text-slate-900 text-sm font-black ml-2 px-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Admin Header */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold mb-2 border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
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
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-mono text-emerald-400 border border-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Local Storage: Active</span>
            </span>
          </div>
        </div>

        {/* 4 Primary Dynamic Platform KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Users */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {language === 'hi' ? 'कुल उपयोगकर्ता' : 'Total Users'}
              </span>
              <Users className="w-4 h-4 text-emerald-700" />
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900">
                {usersList.length}
              </span>
              <span className="text-xs font-bold text-emerald-600">
                ({activeUsersCount} Active)
              </span>
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">
              {usersList.filter((p) => p.role === 'farmer').length} Farmers •{' '}
              {usersList.filter((p) => p.role === 'owner').length} Owners
              {suspendedUsersCount > 0 && ` • ${suspendedUsersCount} Suspended`}
            </span>
          </div>

          {/* Card 2: Tractors */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {language === 'hi' ? 'सूचीबद्ध ट्रैक्टर' : 'Listed Tractors'}
              </span>
              <Tractor className="w-4 h-4 text-amber-600" />
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900">
                {tractorsList.length}
              </span>
              <span className="text-xs font-bold text-emerald-600">
                ({activeTractorsCount} Active)
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              {pendingTractorsCount > 0 ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black animate-pulse">
                  <AlertTriangle className="w-3 h-3" />
                  {pendingTractorsCount} Pending Approval
                </span>
              ) : (
                <span className="text-[10px] text-emerald-600 font-bold block">
                  All listings reviewed
                </span>
              )}
            </div>
          </div>

          {/* Card 3: Rides */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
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
              <strong className="text-blue-700">{activeRidesCount} Active</strong> •{' '}
              <strong className="text-emerald-700">{completedRidesCount} Done</strong> •{' '}
              <strong className="text-red-700">{cancelledRidesCount} Cancelled</strong>
            </span>
          </div>

          {/* Card 4: GMV & Fees */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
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
              Platform Fee: <strong>{formatCurrency(totalPlatformFees)}</strong> (₹80/ride)
            </span>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex gap-2 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-xs max-w-lg">
          {[
            {
              id: 'listings',
              label: language === 'hi' ? 'ट्रैक्टर लिस्टिंग (Tractors)' : 'Tractor Listings',
              count: tractorsList.length,
              badge: pendingTractorsCount > 0 ? pendingTractorsCount : null,
            },
            {
              id: 'bookings',
              label: language === 'hi' ? 'सभी राइड्स (All Rides)' : 'All Rides & Bookings',
              count: bookingsList.length,
            },
            {
              id: 'users',
              label: language === 'hi' ? 'उपयोगकर्ता (Users)' : 'Users Directory',
              count: usersList.length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge ? (
                <span className="px-1.5 py-0.2 bg-amber-400 text-slate-950 rounded-full text-[10px] font-black">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* TAB 1: Tractor Listings Moderation */}
        {activeTab === 'listings' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  {language === 'hi'
                    ? 'ट्रैक्टर लिस्टिंग सत्यापन एवं प्रबंधन'
                    : 'Tractor Listings Moderation'}
                </h2>
                <p className="text-xs text-slate-500">
                  Approve new owner listings, suspend inactive tractors, or remove listings from catalog.
                </p>
              </div>

              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
                {filteredTractors.length} of {tractorsList.length} Tractors
              </span>
            </div>

            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tractorSearch}
                  onChange={(e) => setTractorSearch(e.target.value)}
                  placeholder="Search by brand, model, owner, or village..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                {tractorSearch && (
                  <button
                    onClick={() => setTractorSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400 shrink-0" />
                <select
                  value={tractorStatusFilter}
                  onChange={(e) => setTractorStatusFilter(e.target.value as any)}
                  className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="all">All Statuses ({tractorsList.length})</option>
                  <option value="pending_approval">Pending Approval ({pendingTractorsCount})</option>
                  <option value="active">Active ({activeTractorsCount})</option>
                  <option value="paused">Paused ({tractorsList.filter((t) => t.status === 'paused').length})</option>
                  <option value="rejected">Rejected ({tractorsList.filter((t) => t.status === 'rejected').length})</option>
                </select>
              </div>
            </div>

            {/* Tractors Table */}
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
                  {filteredTractors.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 font-bold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={t.images[0] || DEFAULT_TRACTOR_IMAGE}
                            alt={t.model}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                            }}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0 shadow-2xs"
                          />
                          <div>
                            <div className="text-slate-900 font-bold">
                              {t.brand} {t.model}
                            </div>
                            <span className="text-[11px] text-slate-500 font-normal">
                              {t.horsepower} HP • Reg: {t.registration_number}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 text-slate-700 font-medium">
                        <div className="font-bold text-slate-900">{t.owner_name}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{t.owner_phone}</span>
                      </td>
                      <td className="py-3.5 text-slate-600">
                        <div>{t.location_village}</div>
                        <span className="text-[10px] text-slate-400">{t.district}, {t.state}</span>
                      </td>
                      <td className="py-3.5 font-bold text-emerald-800">
                        <div>{formatCurrency(t.hourly_rate)}/hr</div>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {t.has_driver ? '+ Driver Option' : 'Self drive'}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 ${
                            t.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : t.status === 'pending_approval'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : t.status === 'paused'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {t.status === 'active' && <Check className="w-3 h-3" />}
                          {t.status === 'pending_approval' && <Clock className="w-3 h-3 text-amber-600" />}
                          {t.status === 'paused' && <AlertTriangle className="w-3 h-3" />}
                          {t.status === 'rejected' && <X className="w-3 h-3" />}
                          {t.status === 'pending_approval' ? 'Pending Approval' : t.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                          {/* If Pending: Approve & Reject buttons */}
                          {t.status === 'pending_approval' && (
                            <>
                              <button
                                onClick={() => handleUpdateTractorStatus(t.id, 'active')}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-[11px] flex items-center gap-1 shadow-2xs cursor-pointer transition-colors"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                              <button
                                onClick={() => handleUpdateTractorStatus(t.id, 'rejected')}
                                className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-800 font-bold rounded-xl text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            </>
                          )}

                          {/* If Active: Pause button */}
                          {t.status === 'active' && (
                            <button
                              onClick={() => handleUpdateTractorStatus(t.id, 'paused')}
                              className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold rounded-xl text-[11px] cursor-pointer transition-colors"
                              title="Temporarily suspend listing"
                            >
                              Pause
                            </button>
                          )}

                          {/* If Paused or Rejected: Reactivate button */}
                          {(t.status === 'paused' || t.status === 'rejected') && (
                            <button
                              onClick={() => handleUpdateTractorStatus(t.id, 'active')}
                              className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold rounded-xl text-[11px] cursor-pointer transition-colors flex items-center gap-1"
                            >
                              <Play className="w-3 h-3" />
                              <span>Reactivate</span>
                            </button>
                          )}

                          {/* Delete Listing Button */}
                          <button
                            onClick={() => setDeleteTractorModal(t)}
                            className="p-1.5 bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-xl transition-colors cursor-pointer"
                            title="Delete listing permanently"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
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

            {/* Ride Status Metrics Row (Interactive Filter Pills) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => setBookingStatusFilter('all')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  bookingStatusFilter === 'all'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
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
                    ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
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
                    ? 'bg-blue-800 text-white border-blue-800 shadow-xs'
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
                    ? 'bg-red-800 text-white border-red-800 shadow-xs'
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
                              <p className="text-[10px] text-red-700 font-medium max-w-xs truncate" title={b.cancellation_reason}>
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
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  {language === 'hi' ? 'पंजीकृत उपयोगकर्ता खाते' : 'Users Directory & Moderation'}
                </h2>
                <p className="text-xs text-slate-500">
                  Search farmer and tractor owner accounts, inspect details, and toggle account active/suspended status.
                </p>
              </div>

              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
                {filteredUsers.length} of {usersList.length} Accounts
              </span>
            </div>

            {/* User Search & Filters Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user by name, phone, or village..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                {userSearch && (
                  <button
                    onClick={() => setUserSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value as any)}
                  className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="all">All Roles</option>
                  <option value="farmer">Farmers Only</option>
                  <option value="owner">Owners Only</option>
                </select>

                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value as any)}
                  className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="all">All Account Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="suspended">Suspended Only</option>
                </select>
              </div>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-bold">User</th>
                    <th className="pb-3 font-bold">Contact</th>
                    <th className="pb-3 font-bold">Role</th>
                    <th className="pb-3 font-bold">Location</th>
                    <th className="pb-3 font-bold">Account Status</th>
                    <th className="pb-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((p) => {
                    const isSuspended = p.is_active === false;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 font-bold text-slate-900">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={p.avatar_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80'}
                              alt={p.full_name}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                            <div>
                              <div className="text-slate-900 font-bold flex items-center gap-1.5">
                                <span>{p.full_name}</span>
                                {p.is_verified && (
                                  <span title="Verified User">
                                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono">
                                ID: {p.id}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 text-slate-600 font-mono">
                          <div>{p.phone}</div>
                          <span className="text-[10px] text-slate-400 font-sans">{p.email}</span>
                        </td>
                        <td className="py-3.5">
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
                        <td className="py-3.5 text-slate-600">
                          <div>{p.village}</div>
                          <span className="text-[10px] text-slate-400">{p.district}, {p.state}</span>
                        </td>
                        <td className="py-3.5">
                          {isSuspended ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-black uppercase">
                              <XCircle className="w-3 h-3" />
                              <span>Suspended</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Active</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => setInspectUserModal(p)}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-[11px] transition-colors cursor-pointer"
                              title="Inspect profile"
                            >
                              Inspect
                            </button>

                            {isSuspended ? (
                              <button
                                onClick={() => handleReactivateUser(p)}
                                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-[11px] flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Reactivate</span>
                              </button>
                            ) : (
                              p.role !== 'admin' && (
                                <button
                                  onClick={() => setSuspendUserModal(p)}
                                  className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold rounded-xl text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                                  title="Suspend account"
                                >
                                  <UserX className="w-3.5 h-3.5 text-amber-700" />
                                  <span>Suspend</span>
                                </button>
                              )
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: RIDE DETAILS & CANCELLATION AUDIT MODAL */}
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
                <div className="flex items-center gap-2 font-bold text-red-900">
                  <XCircle className="w-4 h-4 text-red-600" />
                  <span>{language === 'hi' ? 'रद्दीकरण ऑडिट रिकॉर्ड' : 'Cancellation Audit Trail'}</span>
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

            {/* Quick Progression & Admin Override Actions */}
            {['pending', 'confirmed', 'in_progress'].includes(selectedBooking.status) && (
              <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    <span>Admin Ride Control & Resolution</span>
                  </div>

                  {/* Status Progression Controls */}
                  <div className="flex items-center gap-1.5">
                    {selectedBooking.status === 'pending' && (
                      <button
                        onClick={() => handleAdminAdvanceStatus('confirmed')}
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                      >
                        Confirm Ride
                      </button>
                    )}
                    {selectedBooking.status === 'confirmed' && (
                      <button
                        onClick={() => handleAdminAdvanceStatus('in_progress')}
                        className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                      >
                        Start Ride (In Progress)
                      </button>
                    )}
                    {selectedBooking.status === 'in_progress' && (
                      <button
                        onClick={() => handleAdminAdvanceStatus('completed')}
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                      >
                        Complete Ride
                      </button>
                    )}

                    {!showAdminCancelConfirm && (
                      <button
                        onClick={() => setShowAdminCancelConfirm(true)}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                      >
                        Admin Cancel Ride
                      </button>
                    )}
                  </div>
                </div>

                {showAdminCancelConfirm && (
                  <div className="space-y-3 pt-3 border-t border-amber-200">
                    <label className="block text-xs font-bold text-slate-800">
                      Reason for Cancellation (Required for Audit Trail):
                    </label>

                    {/* Preset reason tags for quick faculty demo */}
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Dispute resolution / policy breach',
                        'Tractor mechanical failure / breakdown',
                        'Farmer requested cancellation due to weather',
                        'Incorrect schedule / time conflict',
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAdminCancelReason(preset)}
                          className="px-2.5 py-1 bg-white hover:bg-amber-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-semibold cursor-pointer transition-colors"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      value={adminCancelReason}
                      onChange={(e) => setAdminCancelReason(e.target.value)}
                      placeholder="e.g. Dispute resolution, owner tractor breakdown, or policy issue..."
                      className="w-full text-xs font-medium p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:outline-none"
                    />

                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => {
                          setShowAdminCancelConfirm(false);
                          setAdminCancelReason('');
                        }}
                        className="px-3 py-1.5 bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                      >
                        Dismiss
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

      {/* MODAL 2: DELETE TRACTOR CONFIRMATION MODAL */}
      {deleteTractorModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-red-200">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-black text-slate-900">
                Delete Tractor Listing?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to delete{' '}
                <strong className="text-slate-900">
                  {deleteTractorModal.brand} {deleteTractorModal.model}
                </strong>{' '}
                (Reg: {deleteTractorModal.registration_number}) belonging to{' '}
                {deleteTractorModal.owner_name}? It will be permanently removed from catalog.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setDeleteTractorModal(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteTractor}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Delete Listing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: SUSPEND USER ACCOUNT MODAL */}
      {suspendUserModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-amber-200">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <UserX className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-black text-slate-900">
                Suspend User Account?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to suspend{' '}
                <strong className="text-slate-900">{suspendUserModal.full_name}</strong> ({suspendUserModal.role.toUpperCase()})?
                The account will be flagged as suspended in the system.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setSuspendUserModal(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSuspendUser}
                className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Confirm Suspension
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: INSPECT USER PROFILE MODAL */}
      {inspectUserModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-400">Profile #{inspectUserModal.id}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    inspectUserModal.is_active === false
                      ? 'bg-red-100 text-red-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {inspectUserModal.is_active === false ? 'Suspended' : 'Active'}
                </span>
              </div>
              <button
                onClick={() => setInspectUserModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <img
                src={inspectUserModal.avatar_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80'}
                alt={inspectUserModal.full_name}
                className="w-14 h-14 rounded-full object-cover border-2 border-emerald-600"
              />
              <div>
                <h4 className="text-base font-black text-slate-900">{inspectUserModal.full_name}</h4>
                <p className="text-xs text-slate-500 font-mono">{inspectUserModal.phone}</p>
                <span className="inline-block mt-0.5 px-2 py-0.5 bg-slate-100 text-slate-700 font-bold rounded-md text-[10px] uppercase">
                  Role: {inspectUserModal.role}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Email</span>
                <span className="font-mono text-slate-800">{inspectUserModal.email}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Language</span>
                <span className="font-bold text-emerald-700 uppercase">{inspectUserModal.preferred_language}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Location</span>
                <span className="text-slate-800">{inspectUserModal.village}, {inspectUserModal.district}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Postal Code</span>
                <span className="font-mono text-slate-800">{inspectUserModal.postal_code || '132001'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Identity Verification</span>
                <span className="font-bold text-emerald-700">
                  {inspectUserModal.is_verified ? '✓ Verified (Aadhaar/Kisan Card)' : 'Unverified'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Member Since</span>
                <span className="text-slate-600">{formatDate(inspectUserModal.created_at, language)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              {inspectUserModal.role !== 'admin' && (
                inspectUserModal.is_active === false ? (
                  <button
                    onClick={() => handleReactivateUser(inspectUserModal)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Reactivate Account
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setSuspendUserModal(inspectUserModal);
                      setInspectUserModal(null);
                    }}
                    className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Suspend Account
                  </button>
                )
              )}
              <button
                onClick={() => setInspectUserModal(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer ml-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: RESET DEMO DATA CONFIRMATION MODAL */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-amber-300">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <RefreshCw className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-base font-black text-slate-900">
                Reset All Demo Data to Baseline?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                This will reset all modified tractors, rides, and user statuses back to the clean demonstration state.
              </p>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-left text-[11px] text-amber-900">
                <strong>Presentation Note:</strong> Tractor #108 (New Holland 3630 TX) will return to <em>pending_approval</em> status so you can demonstrate the approval workflow again.
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowResetModal(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmResetDemo}
                className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Yes, Reset Demo Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
