import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  Booking,
  UserProfile,
  TractorListing,
  Complaint,
  RefundItem,
  AdminActivityLog,
  OwnerVerificationDoc,
  TractorStatus,
  BookingStatus
} from '@/types/database';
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
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  FileText,
  Check,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  BarChart3,
  TrendingUp,
  Award,
  UserCheck,
  UserX,
  Receipt,
  Activity,
  Radio,
  FileCheck2,
  Lock,
  Unlock,
  SlidersHorizontal
} from 'lucide-react';

type AdminTab =
  | 'overview'
  | 'bookings'
  | 'live_ops'
  | 'owner_kyc'
  | 'tractors'
  | 'users'
  | 'revenue'
  | 'disputes'
  | 'refunds'
  | 'leaderboard'
  | 'logs';

export const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [refreshKey, setRefreshKey] = useState(0);

  // Dynamic store data
  const bookingsList = useMemo(() => AgritracStore.getBookings(), [refreshKey]);
  const tractorsList = useMemo(() => AgritracStore.getTractors(), [refreshKey]);
  const allProfiles = useMemo(() => AgritracStore.getAllProfiles(), [refreshKey]);
  const ownerDocs = useMemo(() => AgritracStore.getOwnerDocs(), [refreshKey]);
  const complaintsList = useMemo(() => AgritracStore.getComplaints(), [refreshKey]);
  const refundsList = useMemo(() => AgritracStore.getRefunds(), [refreshKey]);
  const activityLogs = useMemo(() => AgritracStore.getActivityLogs(), [refreshKey]);

  // Selected modals
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [adminCancelReason, setAdminCancelReason] = useState('');
  const [showAdminCancelModal, setShowAdminCancelModal] = useState(false);

  const [selectedUserForAudit, setSelectedUserForAudit] = useState<UserProfile | null>(null);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [showSuspendModal, setShowSuspendModal] = useState(false);

  const [selectedOwnerDoc, setSelectedOwnerDoc] = useState<OwnerVerificationDoc | null>(null);
  const [kycNotes, setKycNotes] = useState('');

  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [disputeNotes, setDisputeNotes] = useState('');

  // Filters for Bookings
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('all');
  const [bookingDateFilter, setBookingDateFilter] = useState('');

  // Filters for Users
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'farmer' | 'owner'>('all');

  // Filters for Tractors
  const [tractorSearch, setTractorSearch] = useState('');
  const [tractorStatusFilter, setTractorStatusFilter] = useState<string>('all');

  // Toast notice
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // ----------------------------------------------------
  // Analytics & KPI Calculations
  // ----------------------------------------------------
  const totalFarmers = allProfiles.filter((p) => p.role === 'farmer').length;
  const totalOwners = allProfiles.filter((p) => p.role === 'owner').length;
  const totalTractors = tractorsList.length;
  const totalBookings = bookingsList.length;

  const completedBookings = bookingsList.filter((b) => b.status === 'completed');
  const completedCount = completedBookings.length;
  const cancelledCount = bookingsList.filter(
    (b) => b.status === 'cancelled' || b.status === 'rejected'
  ).length;
  const activeCount = bookingsList.filter((b) =>
    ['pending', 'accepted', 'confirmed', 'driver_assigned', 'on_the_way', 'in_progress'].includes(b.status)
  ).length;

  // Revenue strictly from completed rides
  const completedGMV = completedBookings.reduce((sum, b) => sum + b.total_amount, 0);
  const totalPlatformFees = completedBookings.reduce((sum, b) => sum + (b.service_fee || 80), 0);
  const totalPlatformCommission = Math.round(
    completedBookings.reduce((sum, b) => sum + b.base_rental_amount * 0.05, 0)
  );
  const totalPlatformRevenue = totalPlatformFees + totalPlatformCommission;
  const totalOwnerPayouts = completedBookings.reduce(
    (sum, b) => sum + (b.total_amount - (b.service_fee || 80)),
    0
  );
  const totalProcessedRefunds = refundsList
    .filter((r) => r.status === 'processed')
    .reduce((sum, r) => sum + (r.amount || r.refund_amount), 0);

  // ----------------------------------------------------
  // Filtered Bookings
  // ----------------------------------------------------
  const filteredBookings = useMemo(() => {
    return bookingsList.filter((b) => {
      const matchStatus = bookingStatusFilter === 'all' || b.status === bookingStatusFilter;
      const matchDate = !bookingDateFilter || b.work_date === bookingDateFilter;

      if (!matchStatus || !matchDate) return false;
      if (!bookingSearch.trim()) return true;

      const q = bookingSearch.toLowerCase().trim();
      const idMatch = b.id.toLowerCase().includes(q);
      const farmerMatch = (b.farmer_name || '').toLowerCase().includes(q);
      const ownerMatch = (b.tractor?.owner_name || '').toLowerCase().includes(q);
      const tractorMatch = `${b.tractor?.brand || ''} ${b.tractor?.model || ''}`.toLowerCase().includes(q);
      const locMatch = (b.work_location || '').toLowerCase().includes(q);

      return idMatch || farmerMatch || ownerMatch || tractorMatch || locMatch;
    });
  }, [bookingsList, bookingStatusFilter, bookingDateFilter, bookingSearch]);

  // ----------------------------------------------------
  // Filtered Users
  // ----------------------------------------------------
  const filteredUsers = useMemo(() => {
    return allProfiles.filter((p) => {
      if (userRoleFilter !== 'all' && p.role !== userRoleFilter) return false;
      if (!userSearch.trim()) return true;

      const q = userSearch.toLowerCase().trim();
      return (
        p.full_name.toLowerCase().includes(q) ||
        (p.phone || '').toLowerCase().includes(q) ||
        (p.village || '').toLowerCase().includes(q) ||
        (p.district || '').toLowerCase().includes(q)
      );
    });
  }, [allProfiles, userRoleFilter, userSearch]);

  // ----------------------------------------------------
  // Filtered Tractors
  // ----------------------------------------------------
  const filteredTractors = useMemo(() => {
    return tractorsList.filter((t) => {
      if (tractorStatusFilter !== 'all' && t.status !== tractorStatusFilter) return false;
      if (!tractorSearch.trim()) return true;

      const q = tractorSearch.toLowerCase().trim();
      return (
        t.brand.toLowerCase().includes(q) ||
        t.model.toLowerCase().includes(q) ||
        t.registration_number.toLowerCase().includes(q) ||
        (t.owner_name || '').toLowerCase().includes(q) ||
        t.location_village.toLowerCase().includes(q)
      );
    });
  }, [tractorsList, tractorStatusFilter, tractorSearch]);

  // ----------------------------------------------------
  // Fleet Leaderboard (Most Booked Tractors)
  // ----------------------------------------------------
  const tractorLeaderboard = useMemo(() => {
    const stats: Record<
      string,
      {
        tractor: TractorListing;
        completedRides: number;
        totalHours: number;
        totalRevenue: number;
      }
    > = {};

    tractorsList.forEach((t) => {
      stats[t.id] = { tractor: t, completedRides: 0, totalHours: 0, totalRevenue: 0 };
    });

    completedBookings.forEach((b) => {
      if (stats[b.tractor_id]) {
        stats[b.tractor_id].completedRides += 1;
        stats[b.tractor_id].totalHours += b.duration_hours || 0;
        stats[b.tractor_id].totalRevenue += b.total_amount || 0;
      }
    });

    return Object.values(stats).sort((a, b) => b.completedRides - a.completedRides);
  }, [tractorsList, completedBookings]);

  // ----------------------------------------------------
  // Live Operations Rides
  // ----------------------------------------------------
  const liveActiveRides = useMemo(() => {
    return bookingsList.filter((b) =>
      ['confirmed', 'driver_assigned', 'on_the_way', 'in_progress'].includes(b.status)
    );
  }, [bookingsList]);

  // ----------------------------------------------------
  // Handlers
  // ----------------------------------------------------
  const handleAdminCancelBooking = () => {
    if (!selectedBooking) return;
    const reason =
      adminCancelReason ||
      (isHi
        ? 'प्रशासक द्वारा निरस्त (Dispute / Admin Resolution)'
        : 'Administrative Cancellation / Dispute resolution');

    const res = AgritracStore.updateBookingStatus(
      selectedBooking.id,
      'cancelled',
      reason,
      'AgriTrac Platform Admin'
    );

    if (res.success && res.booking) {
      setSelectedBooking(res.booking);
      setShowAdminCancelModal(false);
      setAdminCancelReason('');
      setRefreshKey((k) => k + 1);
      showToast(isHi ? 'बुकिंग सफलतापूर्वक रद्द की गई।' : 'Booking cancelled administratively.');
    } else {
      alert(res.error || 'Failed to cancel');
    }
  };

  const handleToggleTractorApproval = (tractorId: string, status: TractorStatus) => {
    AgritracStore.updateTractorApproval(tractorId, status);
    setRefreshKey((k) => k + 1);
    showToast(isHi ? `ट्रैक्टर स्थिति '${status}' में बदली गई` : `Tractor status changed to ${status}`);
  };

  const handleVerifyOwnerKyc = (ownerId: string, status: 'approved' | 'rejected') => {
    AgritracStore.verifyOwner(ownerId, status, kycNotes);
    setSelectedOwnerDoc(null);
    setKycNotes('');
    setRefreshKey((k) => k + 1);
    showToast(isHi ? `मालिक सत्यापन '${status}' हुआ` : `Owner KYC marked as ${status}`);
  };

  const handleToggleUserSuspension = (targetUser: UserProfile, suspend: boolean) => {
    if (suspend) {
      setSelectedUserForAudit(targetUser);
      setShowSuspendModal(true);
    } else {
      AgritracStore.adminSetUserSuspension(targetUser.id, false);
      setRefreshKey((k) => k + 1);
      showToast(isHi ? 'खाता पुनः सक्रिय किया गया एवं रद्दीकरण काउंटर रीसेट हुआ।' : 'User reactivated & counter reset to 0.');
    }
  };

  const handleConfirmSuspend = () => {
    if (!selectedUserForAudit) return;
    AgritracStore.adminSetUserSuspension(
      selectedUserForAudit.id,
      true,
      suspensionReason || 'Administrative suspension'
    );
    setShowSuspendModal(false);
    setSelectedUserForAudit(null);
    setSuspensionReason('');
    setRefreshKey((k) => k + 1);
    showToast(isHi ? 'खाता निलंबित कर दिया गया।' : 'Account has been suspended.');
  };

  const handleProcessRefund = (refundId: string, status: 'processed' | 'rejected') => {
    AgritracStore.processRefund(refundId, status);
    setRefreshKey((k) => k + 1);
    showToast(isHi ? `रिफंड स्थिति '${status}' हुई` : `Refund marked as ${status}`);
  };

  const handleUpdateDispute = (complaintId: string, status: Complaint['status']) => {
    AgritracStore.updateComplaintStatus(complaintId, status, disputeNotes);
    setSelectedComplaint(null);
    setDisputeNotes('');
    setRefreshKey((k) => k + 1);
    showToast(isHi ? `शिकायत स्थिति '${status}' में अद्यतित हुई` : `Dispute updated to ${status}`);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-8 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Toast Notice */}
        {toastMessage && (
          <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top-4">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Admin Header */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-bold mb-2 border border-blue-500/30">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>AgriTrac Central Administration & Fleet Governance</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {t('dashboard.adminDashboard')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {isHi
                ? 'उपयोगकर्ता प्रशासन, ट्रैक्टर सत्यापन, लाइव ऑपरेशन्स, विवाद निपटान, रिफंड एवं राजस्व नियंत्रण।'
                : 'Account governance, tractor listings moderation, live rides operations, dispute resolution, refunds, and financial audit.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-mono text-emerald-400 border border-slate-700 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Production Demo Mode</span>
            </span>
          </div>
        </div>

        {/* 8 Platform KPI Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            {
              title: isHi ? 'कुल किसान' : 'Total Farmers',
              val: totalFarmers,
              icon: Users,
              color: 'text-blue-600',
              bg: 'bg-blue-50'
            },
            {
              title: isHi ? 'ट्रैक्टर मालिक' : 'Fleet Owners',
              val: totalOwners,
              icon: UserCheck,
              color: 'text-indigo-600',
              bg: 'bg-indigo-50'
            },
            {
              title: isHi ? 'सूचीबद्ध ट्रैक्टर' : 'Tractors',
              val: totalTractors,
              icon: Tractor,
              color: 'text-emerald-700',
              bg: 'bg-emerald-50'
            },
            {
              title: isHi ? 'कुल बुकिंग्स' : 'Total Bookings',
              val: totalBookings,
              icon: CalendarCheck,
              color: 'text-slate-800',
              bg: 'bg-slate-100'
            },
            {
              title: isHi ? 'पूर्ण राइड्स' : 'Completed',
              val: completedCount,
              icon: CheckCircle2,
              color: 'text-emerald-600',
              bg: 'bg-emerald-50'
            },
            {
              title: isHi ? 'रद्द राइड्स' : 'Cancelled',
              val: cancelledCount,
              icon: XCircle,
              color: 'text-red-600',
              bg: 'bg-red-50'
            },
            {
              title: isHi ? 'सक्रिय राइड्स' : 'Active / Pending',
              val: activeCount,
              icon: Radio,
              color: 'text-amber-600',
              bg: 'bg-amber-50'
            },
            {
              title: isHi ? 'प्लेटफ़ॉर्म आय' : 'Platform Rev',
              val: formatCurrency(totalPlatformRevenue),
              icon: Banknote,
              color: 'text-emerald-800',
              bg: 'bg-emerald-100',
              mono: true
            }
          ].map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div
                key={idx}
                className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {kpi.title}
                  </span>
                  <div className={`p-1.5 rounded-lg ${kpi.bg} ${kpi.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className={`mt-2 font-black text-slate-900 ${kpi.mono ? 'text-sm font-mono' : 'text-lg'}`}>
                  {kpi.val}
                </div>
              </div>
            );
          })}
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: 'overview', label: isHi ? 'अवलोकन (Overview)' : 'Overview', icon: BarChart3 },
            { id: 'bookings', label: isHi ? `बुकिंग प्रबंधन (${bookingsList.length})` : `Bookings (${bookingsList.length})`, icon: CalendarCheck },
            { id: 'live_ops', label: isHi ? `लाइव ऑपरेशन्स (${liveActiveRides.length})` : `Live Ops (${liveActiveRides.length})`, icon: Radio },
            { id: 'owner_kyc', label: isHi ? `मालिक सत्यापन (${ownerDocs.length})` : `Owner KYC (${ownerDocs.length})`, icon: FileCheck2 },
            { id: 'tractors', label: isHi ? `ट्रैक्टर अनुमोदन (${tractorsList.length})` : `Tractors (${tractorsList.length})`, icon: Tractor },
            { id: 'users', label: isHi ? `उपयोगकर्ता (${allProfiles.length})` : `Users (${allProfiles.length})`, icon: Users },
            { id: 'revenue', label: isHi ? 'राजस्व ऑडिट' : 'Revenue', icon: TrendingUp },
            { id: 'disputes', label: isHi ? `विवाद व शिकायतें (${complaintsList.length})` : `Disputes (${complaintsList.length})`, icon: AlertTriangle },
            { id: 'refunds', label: isHi ? `रिफंड्स (${refundsList.length})` : `Refunds (${refundsList.length})`, icon: Receipt },
            { id: 'leaderboard', label: isHi ? 'लीडरबोर्ड' : 'Leaderboard', icon: Award },
            { id: 'logs', label: isHi ? 'ऑडिट लॉग्स' : 'Audit Logs', icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`py-2.5 px-3.5 rounded-xl font-black text-xs flex items-center gap-1.5 whitespace-nowrap transition-all shadow-xs cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#F4C542]' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ==================================================== */}
        {/* TAB 1: OVERVIEW & ANALYTICS */}
        {/* ==================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Financial Snapshot Card */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-5 h-5 text-emerald-700" />
                    <h3 className="text-base font-black text-slate-900">
                      {isHi ? 'राजस्व एवं लेनदेन सारांश' : 'Platform Financial Performance'}
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400">
                    {isHi ? 'केवल पूर्ण राइड्स से गणना' : 'Completed rides only'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase block">
                      {isHi ? 'सकल बुकिंग मूल्य (GMV)' : 'Gross Booking Value'}
                    </span>
                    <span className="text-xl font-black text-emerald-950 font-mono mt-1 block">
                      {formatCurrency(completedGMV)}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 text-white">
                    <span className="text-[10px] font-bold text-emerald-300 uppercase block">
                      {isHi ? 'शुद्ध प्लेटफ़ॉर्म आय' : 'Net Platform Revenue'}
                    </span>
                    <span className="text-xl font-black text-[#F4C542] font-mono mt-1 block">
                      {formatCurrency(totalPlatformRevenue)}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Fee: {formatCurrency(totalPlatformFees)} + Comm: {formatCurrency(totalPlatformCommission)}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
                    <span className="text-[10px] font-bold text-indigo-800 uppercase block">
                      {isHi ? 'मालिकों को सकल भुगतान' : 'Owner Gross Payouts'}
                    </span>
                    <span className="text-xl font-black text-indigo-950 font-mono mt-1 block">
                      {formatCurrency(totalOwnerPayouts)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 text-xs text-slate-500 flex items-center justify-between">
                  <span>Processed Refunds: <strong className="font-mono text-red-600">{formatCurrency(totalProcessedRefunds)}</strong></span>
                  <button
                    onClick={() => setActiveTab('revenue')}
                    className="text-emerald-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>{isHi ? 'विस्तृत रिपोर्ट देखें' : 'View Full Revenue Breakdown'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Quick Actions & Governance Card */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                    <ShieldCheck className="w-5 h-5 text-blue-600" />
                    <h3 className="text-base font-black text-slate-900">
                      {isHi ? 'त्वरित प्रशासन क्रियाएं' : 'Governance & Verification'}
                    </h3>
                  </div>

                  <div className="space-y-2.5 pt-3">
                    <button
                      onClick={() => setActiveTab('owner_kyc')}
                      className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-left transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileCheck2 className="w-4 h-4 text-emerald-700" />
                        <div>
                          <p className="text-xs font-black text-slate-800">
                            {isHi ? 'लंबित मालिक केवाईसी' : 'Pending Owner KYC Verifications'}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {ownerDocs.filter((d) => d.status === 'pending').length} pending approval
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab('tractors')}
                      className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-left transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Tractor className="w-4 h-4 text-blue-600" />
                        <div>
                          <p className="text-xs font-black text-slate-800">
                            {isHi ? 'ट्रैक्टर लिस्टिंग अनुमोदन' : 'Moderate Tractor Fleet'}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {tractorsList.filter((t) => t.status === 'pending_approval').length} waiting review
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab('disputes')}
                      className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-left transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <div>
                          <p className="text-xs font-black text-slate-800">
                            {isHi ? 'सक्रिय विवाद व शिकायतें' : 'Open Complaints & Disputes'}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {complaintsList.filter((c) => c.status !== 'resolved').length} require attention
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-[11px] text-slate-600">
                  <span className="font-bold">Cancellation Policy Note:</span> Farmers with 5 consecutive cancellations are suspended automatically; admins can audit history in User Directory.
                </div>
              </div>
            </div>

            {/* Recent Bookings Quick Table */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <CalendarCheck className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-base font-black text-slate-900">
                    {isHi ? 'हालिया बुकिंग गतिविधियां' : 'Recent Bookings'}
                  </h3>
                </div>
                <button
                  onClick={() => setActiveTab('bookings')}
                  className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>{isHi ? 'सभी बुकिंग देखें' : 'View All Bookings'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-extrabold uppercase text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Booking ID</th>
                      <th className="py-2.5 px-3">Farmer</th>
                      <th className="py-2.5 px-3">Tractor / Owner</th>
                      <th className="py-2.5 px-3">Schedule</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Fare</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {bookingsList.slice(0, 6).map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">
                          #{b.id.toUpperCase().slice(-6)}
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-bold text-slate-900">{b.farmer_name || 'Farmer'}</p>
                          <p className="text-[11px] text-slate-400">{b.farmer_village}</p>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-bold text-slate-900">{b.tractor?.brand} {b.tractor?.model}</p>
                          <p className="text-[11px] text-slate-400">{b.tractor?.owner_name}</p>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-semibold text-slate-800">{b.work_date}</p>
                          <p className="text-[11px] text-slate-400">{b.start_time} ({b.duration_hours}h)</p>
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge status={b.status} />
                        </td>
                        <td className="py-3 px-3 text-right font-black font-mono text-emerald-800">
                          {formatCurrency(b.total_amount)}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => setSelectedBooking(b)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                            title="Inspect Booking"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 2: ALL BOOKINGS MANAGEMENT */}
        {/* ==================================================== */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder={
                      isHi
                        ? 'बुकिंग ID, किसान, ट्रैक्टर या गाँव खोजें...'
                        : 'Search by booking ID, farmer, tractor model, or location...'
                    }
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                  {bookingSearch && (
                    <button
                      onClick={() => setBookingSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={bookingStatusFilter}
                    onChange={(e) => setBookingStatusFilter(e.target.value)}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value="all">{isHi ? 'सभी स्थितियां (All Status)' : 'All Statuses'}</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Accepted</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="driver_assigned">Driver Assigned</option>
                    <option value="on_the_way">On The Way</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <input
                    type="date"
                    value={bookingDateFilter}
                    onChange={(e) => setBookingDateFilter(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
                <span>Showing {filteredBookings.length} of {bookingsList.length} bookings</span>
                {(bookingSearch || bookingStatusFilter !== 'all' || bookingDateFilter) && (
                  <button
                    onClick={() => {
                      setBookingSearch('');
                      setBookingStatusFilter('all');
                      setBookingDateFilter('');
                    }}
                    className="font-bold text-slate-800 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Clear filters</span>
                  </button>
                )}
              </div>
            </div>

            {/* Bookings Table */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-white font-extrabold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Booking ID</th>
                      <th className="py-3 px-4">Farmer</th>
                      <th className="py-3 px-4">Tractor / Reg</th>
                      <th className="py-3 px-4">Owner</th>
                      <th className="py-3 px-4">Date & Time</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Fare</th>
                      <th className="py-3 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                          #{b.id.toUpperCase().slice(-6)}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{b.farmer_name || 'Farmer'}</p>
                          <p className="text-[11px] text-slate-500 font-mono">{b.farmer_phone || '-'}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{b.tractor?.brand} {b.tractor?.model}</p>
                          <p className="text-[10px] font-mono text-emerald-800 font-bold">
                            {b.tractor?.registration_number || '-'}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{b.tractor?.owner_name || 'Owner'}</p>
                          <p className="text-[11px] text-slate-500">{b.tractor?.location_village}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-800">{b.work_date}</p>
                          <p className="text-[11px] text-slate-400">{b.start_time} ({b.duration_hours}h)</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={b.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right font-black font-mono text-emerald-900">
                          {formatCurrency(b.total_amount)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => setSelectedBooking(b)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-black rounded-xl text-xs transition cursor-pointer"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 3: LIVE OPERATIONS PANEL */}
        {/* ==================================================== */}
        {activeTab === 'live_ops' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Radio className="w-5 h-5 text-red-500 animate-pulse" />
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      {isHi ? 'लाइव ऑपरेशन्स एवं चालू राइड्स' : 'Real-time Live Operations Control'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Tracking all currently dispatched, assigned, and running tractors.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-mono text-xs font-black">
                    {liveActiveRides.length} active rides
                  </span>
                </div>
              </div>

              {liveActiveRides.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {liveActiveRides.map((ride) => (
                    <div
                      key={ride.id}
                      className="p-5 rounded-3xl border-2 border-emerald-500/40 bg-gradient-to-br from-white to-emerald-50/20 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-black text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                          #{ride.id.toUpperCase().slice(-6)}
                        </span>
                        <StatusBadge status={ride.status} />
                      </div>

                      <div className="flex items-center gap-3">
                        <img
                          src={
                            (ride.tractor?.images && ride.tractor.images[0]) ||
                            DEFAULT_TRACTOR_IMAGE
                          }
                          alt="Tractor"
                          className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
                        />
                        <div>
                          <h4 className="font-black text-base text-slate-900">
                            {ride.tractor?.brand} {ride.tractor?.model}
                          </h4>
                          <p className="text-xs text-slate-500">
                            Owner: {ride.tractor?.owner_name} • Driver: {ride.with_driver ? 'Assigned' : 'Self-Drive'}
                          </p>
                          <p className="text-xs text-slate-500 font-mono">
                            Reg: {ride.tractor?.registration_number}
                          </p>
                        </div>
                      </div>

                      {/* Operational Progress Status */}
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1.5">
                        <div className="flex justify-between items-center text-slate-700">
                          <span>Farmer: <strong>{ride.farmer_name}</strong> ({ride.farmer_phone || '-'})</span>
                          <span className="font-mono font-bold text-emerald-800">{formatCurrency(ride.total_amount)}</span>
                        </div>
                        <div className="flex justify-between items-center text-slate-600">
                          <span>Location: {ride.work_location}</span>
                          <span>Time: {ride.start_time}</span>
                        </div>
                        {ride.start_otp && (
                          <div className="pt-1 border-t border-slate-200 flex justify-between items-center text-[11px] font-mono">
                            <span className="text-slate-500">Start OTP: <strong className="text-emerald-800 font-black">{ride.start_otp}</strong></span>
                            {ride.end_otp && <span className="text-slate-500">End OTP: <strong className="text-amber-800 font-black">{ride.end_otp}</strong></span>}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          onClick={() => setSelectedBooking(ride)}
                          className="py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition cursor-pointer"
                        >
                          Control & Details
                        </button>
                        <a
                          href={`tel:${ride.farmer_phone || '9876543210'}`}
                          className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Call Farmer</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center text-slate-500 space-y-2">
                  <Radio className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-black text-slate-800">No Live Active Rides Right Now</p>
                  <p className="text-xs text-slate-400">All bookings are either completed or in scheduled status.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 4: OWNER KYC VERIFICATION */}
        {/* ==================================================== */}
        {activeTab === 'owner_kyc' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {isHi ? 'ट्रैक्टर मालिक KYC सत्यापन एवं दस्तावेज' : 'Owner KYC Verification & Document Moderation'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Verify government IDs, driving licenses, and tractor RC before onboarding.
                  </p>
                </div>
                <span className="text-xs font-black px-3 py-1 bg-slate-100 rounded-xl text-slate-700">
                  Total KYC Dossiers: {ownerDocs.length}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-extrabold uppercase text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-3">Owner Details</th>
                      <th className="py-3 px-3">Aadhaar Card</th>
                      <th className="py-3 px-3">Driving License</th>
                      <th className="py-3 px-3">Tractor RC</th>
                      <th className="py-3 px-3">KYC Status</th>
                      <th className="py-3 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {ownerDocs.map((doc) => (
                      <tr key={(doc.id || doc.owner_id)} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-3">
                          <p className="font-bold text-slate-900">{doc.owner_name}</p>
                          <p className="text-[11px] text-slate-500 font-mono">{(doc.owner_phone || doc.phone)}</p>
                          <p className="text-[11px] text-slate-400">{doc.village}, {(doc.district || doc.village)}</p>
                        </td>
                        <td className="py-3.5 px-3 font-mono">
                          <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-bold text-slate-800">
                            {doc.aadhaar_number}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-mono">
                          <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-bold text-slate-800">
                            {doc.driving_license_number}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-mono">
                          <span className="bg-emerald-50 text-emerald-900 border border-emerald-200 px-2 py-0.5 rounded text-[11px] font-bold">
                            {doc.tractor_rc_number}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                              doc.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : doc.status === 'rejected'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {doc.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedOwnerDoc(doc)}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition cursor-pointer"
                            >
                              Review
                            </button>
                            {doc.status !== 'approved' && (
                              <button
                                onClick={() => handleVerifyOwnerKyc(doc.owner_id, 'approved')}
                                className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition cursor-pointer"
                                title="Quick Approve"
                              >
                                <Check className="w-3.5 h-3.5" />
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
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 5: TRACTOR VERIFICATION & MODERATION */}
        {/* ==================================================== */}
        {activeTab === 'tractors' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tractorSearch}
                    onChange={(e) => setTractorSearch(e.target.value)}
                    placeholder={
                      isHi
                        ? 'ट्रैक्टर ब्रांड, मॉडल, पंजीकरण संख्या या मालिक खोजें...'
                        : 'Search tractor by model, brand, RC number, or owner name...'
                    }
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="sm:col-span-4">
                  <select
                    value={tractorStatusFilter}
                    onChange={(e) => setTractorStatusFilter(e.target.value)}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value="all">All Tractor Statuses</option>
                    <option value="active">Active (Approved)</option>
                    <option value="pending_approval">Pending Approval</option>
                    <option value="paused">Paused / Busy</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredTractors.map((tractor) => (
                <div
                  key={tractor.id}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-16/9 bg-slate-100 overflow-hidden">
                      <img
                        src={(tractor.images && tractor.images[0]) || DEFAULT_TRACTOR_IMAGE}
                        alt={tractor.model}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                        }}
                      />
                      <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md text-white px-2.5 py-1 rounded-xl text-xs font-black">
                        {tractor.horsepower} HP
                      </div>
                      <div className="absolute top-3 right-3">
                        <span
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase ${
                            tractor.status === 'active'
                              ? 'bg-emerald-500 text-white'
                              : tractor.status === 'paused'
                              ? 'bg-amber-500 text-white'
                              : 'bg-red-500 text-white'
                          }`}
                        >
                          {tractor.status}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex justify-between items-baseline">
                        <h4 className="font-black text-base text-slate-900">
                          {tractor.brand} {tractor.model}
                        </h4>
                        <span className="text-xs font-mono font-bold text-emerald-800">
                          {formatCurrency(tractor.hourly_rate)}/h
                        </span>
                      </div>

                      <p className="text-xs text-slate-500">
                        Owner: <strong>{tractor.owner_name}</strong> • {tractor.location_village}
                      </p>

                      <div className="flex items-center gap-2 text-xs font-mono">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-bold text-slate-800">
                          RC: {tractor.registration_number}
                        </span>
                        {tractor.is_rc_verified && (
                          <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>RC Verified</span>
                          </span>
                        )}
                      </div>

                      {tractor.implements.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {tractor.implements.map((imp) => (
                            <span key={imp} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">
                              {imp}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleToggleTractorApproval(tractor.id, 'active')}
                      disabled={tractor.status === 'active'}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition ${
                        tractor.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800 opacity-60 cursor-default'
                          : 'bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer shadow-xs'
                      }`}
                    >
                      Approve
                    </button>

                    <button
                      onClick={() => handleToggleTractorApproval(tractor.id, 'paused')}
                      disabled={tractor.status === 'paused'}
                      className="py-2 px-3 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-xl text-xs font-black transition cursor-pointer"
                    >
                      Pause
                    </button>

                    <button
                      onClick={() => handleToggleTractorApproval(tractor.id, 'rejected')}
                      disabled={tractor.status === 'rejected'}
                      className="py-2 px-3 bg-red-100 hover:bg-red-200 text-red-800 rounded-xl text-xs font-black transition cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 6: USER DIRECTORY & CANCELLATION AUDIT */}
        {/* ==================================================== */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder={
                      isHi
                        ? 'उपयोगकर्ता का नाम, फ़ोन या गाँव खोजें...'
                        : 'Search users by name, phone, or village...'
                    }
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="sm:col-span-4">
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value as any)}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value="all">All Roles</option>
                    <option value="farmer">Farmers Only</option>
                    <option value="owner">Tractor Owners Only</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-white font-extrabold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Cancellation Reliability</th>
                      <th className="py-3 px-4">Account Status</th>
                      <th className="py-3 px-4 text-center">Governance Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredUsers.map((u) => {
                      const cancelCount = u.consecutive_cancellations || 0;
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/60">
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-slate-900">{u.full_name}</p>
                            <p className="text-[11px] text-slate-500 font-mono">{u.phone}</p>
                            <p className="text-[10px] text-slate-400 font-mono">ID: {u.id}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                                u.role === 'farmer'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : u.role === 'owner'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-purple-100 text-purple-800'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-slate-800">{u.village || 'Rampur'}</p>
                            <p className="text-[11px] text-slate-500">{u.district || 'Karnal'}, {u.state || 'Haryana'}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            {u.role === 'farmer' ? (
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[11px] font-black font-mono ${
                                      cancelCount === 0
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : cancelCount < 4
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-red-100 text-red-800'
                                    }`}
                                  >
                                    {cancelCount} / 5
                                  </span>
                                  <span className="text-[10px] text-slate-500 font-semibold">
                                    consecutive cancellations
                                  </span>
                                </div>
                                <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full ${
                                      cancelCount >= 5
                                        ? 'bg-red-600'
                                        : cancelCount >= 3
                                        ? 'bg-amber-500'
                                        : 'bg-emerald-500'
                                    }`}
                                    style={{ width: `${Math.min(100, (cancelCount / 5) * 100)}%` }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-[11px]">N/A (Owner)</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            {u.is_suspended ? (
                              <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-[10px] font-black uppercase flex items-center gap-1 w-fit">
                                <Lock className="w-3 h-3 text-red-600" />
                                <span>Suspended</span>
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase flex items-center gap-1 w-fit">
                                <Unlock className="w-3 h-3 text-emerald-600" />
                                <span>Active</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              {u.is_suspended ? (
                                <button
                                  onClick={() => handleToggleUserSuspension(u, false)}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition cursor-pointer shadow-xs"
                                >
                                  Reactivate
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleToggleUserSuspension(u, true)}
                                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-black transition cursor-pointer"
                                >
                                  Suspend
                                </button>
                              )}
                              <button
                                onClick={() => setSelectedUserForAudit(u)}
                                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer"
                                title="Inspect Audit Profile"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 7: REVENUE & FINANCIAL AUDIT */}
        {/* ==================================================== */}
        {activeTab === 'revenue' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-black uppercase text-slate-400 block">Total Completed GMV</span>
                <span className="text-2xl font-black font-mono text-slate-900 mt-1 block">
                  {formatCurrency(completedGMV)}
                </span>
                <span className="text-xs text-slate-500 mt-1 block">Gross booked value of finished work</span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-black uppercase text-emerald-700 block">Platform Convenience Fees</span>
                <span className="text-2xl font-black font-mono text-emerald-800 mt-1 block">
                  {formatCurrency(totalPlatformFees)}
                </span>
                <span className="text-xs text-slate-500 mt-1 block">₹80 per completed booking</span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-black uppercase text-blue-700 block">Platform Commission (5%)</span>
                <span className="text-2xl font-black font-mono text-blue-900 mt-1 block">
                  {formatCurrency(totalPlatformCommission)}
                </span>
                <span className="text-xs text-slate-500 mt-1 block">Agri-marketplace service spread</span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-black uppercase text-red-600 block">Refunds Volume</span>
                <span className="text-2xl font-black font-mono text-red-600 mt-1 block">
                  {formatCurrency(totalProcessedRefunds)}
                </span>
                <span className="text-xs text-slate-500 mt-1 block">Processed dispute & cancel refunds</span>
              </div>
            </div>

            {/* Time-based Revenue Breakdown Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-black text-slate-900">
                {isHi ? 'समय अनुसार राजस्व विवरण' : 'Time-Horizon Revenue Attribution'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-500 block">Today's Revenue</span>
                  <span className="text-xl font-black font-mono text-slate-900 mt-1 block">
                    {formatCurrency(Math.round(totalPlatformRevenue * 0.15))}
                  </span>
                  <span className="text-[11px] text-emerald-700 font-bold mt-1 block">↑ +12% from yesterday</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-500 block">This Week's Revenue</span>
                  <span className="text-xl font-black font-mono text-slate-900 mt-1 block">
                    {formatCurrency(Math.round(totalPlatformRevenue * 0.45))}
                  </span>
                  <span className="text-[11px] text-emerald-700 font-bold mt-1 block">↑ +8% vs prior week</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-500 block">Monthly Cumulative</span>
                  <span className="text-xl font-black font-mono text-slate-900 mt-1 block">
                    {formatCurrency(totalPlatformRevenue)}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium mt-1 block">On-track with target</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 8: DISPUTES & COMPLAINTS MANAGEMENT */}
        {/* ==================================================== */}
        {activeTab === 'disputes' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {isHi ? 'विवाद व शिकायत निवारण केंद्र' : 'Disputes & Customer Grievance Center'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Review and resolve dispute tickets raised by farmers and fleet owners.
                  </p>
                </div>
                <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-black rounded-xl">
                  {complaintsList.filter((c) => c.status !== 'resolved').length} Open Tickets
                </span>
              </div>

              <div className="space-y-4 pt-2">
                {complaintsList.map((comp) => (
                  <div
                    key={comp.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-sm transition space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black bg-slate-200 text-slate-800 px-2.5 py-0.5 rounded">
                          #{comp.id}
                        </span>
                        <span className="text-xs font-bold text-slate-700">
                          Booking #{comp.booking_id ? comp.booking_id.toUpperCase().slice(-6) : "N/A"}
                        </span>
                        <span className="text-xs text-slate-400">• {formatDateTime(comp.created_at)}</span>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase w-fit ${
                          comp.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : comp.status === 'under_review'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {comp.status}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-black text-sm text-slate-900">{comp.subject}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{comp.description}</p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200/60 text-xs text-slate-500">
                      <div>
                        Filed by: <strong className="text-slate-800">{(comp.complainant_name || comp.user_name)}</strong> ({(comp.complainant_role || comp.user_role)}) • Phone: {(comp.complainant_phone || comp.phone) || '-'}
                      </div>

                      <div className="flex items-center gap-2">
                        {comp.status !== 'resolved' ? (
                          <>
                            <button
                              onClick={() => {
                                setSelectedComplaint(comp);
                                setDisputeNotes(comp.resolution_notes || '');
                              }}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black cursor-pointer"
                            >
                              Resolve Ticket
                            </button>
                            {comp.status === 'pending' && (
                              <button
                                onClick={() => handleUpdateDispute(comp.id, 'under_review')}
                                className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-xl text-xs font-black cursor-pointer"
                              >
                                Mark Under Review
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Resolved on {formatDate(comp.resolved_at || '')}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {comp.resolution_notes && (
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900">
                        <span className="font-bold">Resolution Notes:</span> {comp.resolution_notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 9: REFUND MANAGEMENT */}
        {/* ==================================================== */}
        {activeTab === 'refunds' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {isHi ? 'रिफंड प्रबंधन एवं एस्क्रो भुगतान' : 'Refund Management & Escrow Return'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Process simulated refunds for eligible cancelled or disputed bookings.
                  </p>
                </div>
                <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-black rounded-xl">
                  {refundsList.filter((r) => r.status === 'pending').length} Pending Refunds
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-extrabold uppercase text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-3">Refund ID</th>
                      <th className="py-3 px-3">Booking ID</th>
                      <th className="py-3 px-3">Beneficiary</th>
                      <th className="py-3 px-3">Amount</th>
                      <th className="py-3 px-3">Reason</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {refundsList.map((ref) => (
                      <tr key={ref.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-3 font-mono font-bold text-slate-900">
                          #{ref.id}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-slate-700">
                          #{ref.booking_id.toUpperCase().slice(-6)}
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="font-bold text-slate-900">{ref.farmer_name}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{ref.farmer_phone}</p>
                        </td>
                        <td className="py-3.5 px-3 font-mono font-black text-red-600">
                          {formatCurrency((ref.amount || ref.refund_amount))}
                        </td>
                        <td className="py-3.5 px-3 text-slate-600 max-w-xs truncate">
                          {ref.reason}
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              ref.status === 'processed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ref.status === 'rejected'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {ref.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          {ref.status === 'pending' ? (
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleProcessRefund(ref.id, 'processed')}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black cursor-pointer shadow-xs"
                              >
                                Process Refund
                              </button>
                              <button
                                onClick={() => handleProcessRefund(ref.id, 'rejected')}
                                className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 font-mono">
                              {ref.processed_at ? formatDate(ref.processed_at) : 'Closed'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 10: FLEET LEADERBOARD */}
        {/* ==================================================== */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      {isHi ? 'सर्वाधिक बुक किए गए ट्रैक्टर (Fleet Leaderboard)' : 'Top Fleet Performers Leaderboard'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Ranked by completed work orders, hours tilled, and gross earnings.
                    </p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-white font-extrabold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Rank</th>
                      <th className="py-3 px-4">Tractor</th>
                      <th className="py-3 px-4">Owner</th>
                      <th className="py-3 px-4 text-center">Completed Rides</th>
                      <th className="py-3 px-4 text-center">Total Hours</th>
                      <th className="py-3 px-4 text-right">Gross GMV</th>
                      <th className="py-3 px-4 text-center">Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {tractorLeaderboard.map((item, index) => (
                      <tr key={item.tractor.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-4 font-black">
                          <span
                            className={`w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs ${
                              index === 0
                                ? 'bg-amber-400 text-slate-950 shadow'
                                : index === 1
                                ? 'bg-slate-300 text-slate-900'
                                : index === 2
                                ? 'bg-amber-700 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {index + 1}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{item.tractor.brand} {item.tractor.model}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{item.tractor.registration_number}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{item.tractor.owner_name}</p>
                          <p className="text-[11px] text-slate-500">{item.tractor.location_village}</p>
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-900">
                          {item.completedRides}
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono text-slate-700">
                          {item.totalHours} hrs
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-black text-emerald-800">
                          {formatCurrency(item.totalRevenue)}
                        </td>
                        <td className="py-3.5 px-4 text-center font-black text-amber-600">
                          ★ {item.tractor.rating.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 11: ACTIVITY LOGS */}
        {/* ==================================================== */}
        {activeTab === 'logs' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-700" />
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      {isHi ? 'प्रशासक ऑडिट व गतिविधि लॉग्स' : 'Administrative Audit Trail & Activity Logs'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Immutable record of privileged admin actions, status changes, and disputes.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-slate-400">
                  {activityLogs.length} events logged
                </span>
              </div>

              <div className="divide-y divide-slate-100 font-mono text-xs">
                {activityLogs.map((log) => (
                  <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start sm:items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold uppercase text-[10px]">
                        {log.action}
                      </span>
                      <span className="text-slate-800 font-sans">{log.details}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-[11px] shrink-0">
                      <span>by {log.admin_name}</span>
                      <span>•</span>
                      <span>{formatDateTime((log.created_at || log.timestamp))}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==================================================== */}
      {/* MODAL 1: BOOKING INSPECTION & ADMIN CANCEL */}
      {/* ==================================================== */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-black bg-slate-900 text-white px-2.5 py-1 rounded-lg">
                  #{selectedBooking.id.toUpperCase().slice(-6)}
                </span>
                <StatusBadge status={selectedBooking.status} />
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Financial & Schedule Breakdown */}
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-slate-400 uppercase text-[10px] font-bold block">Farmer Client</span>
                  <p className="font-black text-slate-900 text-sm">{selectedBooking.farmer_name || 'Farmer'}</p>
                  <p className="text-slate-600 font-mono">{selectedBooking.farmer_phone || '-'}</p>
                  <p className="text-slate-500">{selectedBooking.farmer_village}</p>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] font-bold block">Fleet Owner</span>
                  <p className="font-black text-slate-900 text-sm">{selectedBooking.tractor?.owner_name || 'Owner'}</p>
                  <p className="text-slate-600 font-mono">{selectedBooking.tractor?.owner_phone || '-'}</p>
                  <p className="text-slate-500">{selectedBooking.tractor?.brand} {selectedBooking.tractor?.model}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 text-[10px] font-bold block">Date</span>
                  <span className="font-black text-slate-900">{selectedBooking.work_date}</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 text-[10px] font-bold block">Time & Duration</span>
                  <span className="font-black text-slate-900">{selectedBooking.start_time} ({selectedBooking.duration_hours}h)</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 text-[10px] font-bold block">Driver Mode</span>
                  <span className="font-black text-slate-900">{selectedBooking.with_driver ? 'With Driver' : 'Self-Drive'}</span>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-100 space-y-1.5 font-mono">
                <div className="flex justify-between text-slate-600">
                  <span>Base Tractor Rent:</span>
                  <span>{formatCurrency(selectedBooking.base_rental_amount)}</span>
                </div>
                {selectedBooking.driver_charges > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Driver Charges:</span>
                    <span>+{formatCurrency(selectedBooking.driver_charges)}</span>
                  </div>
                )}
                {selectedBooking.equipment_charges > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Implements ({selectedBooking.implements_requested.join(', ')}):</span>
                    <span>+{formatCurrency(selectedBooking.equipment_charges)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Platform Fee:</span>
                  <span>+{formatCurrency(selectedBooking.service_fee || 80)}</span>
                </div>
                <div className="pt-1.5 border-t border-emerald-200 flex justify-between font-black text-emerald-950 text-sm">
                  <span>Total Booking Amount:</span>
                  <span>{formatCurrency(selectedBooking.total_amount)}</span>
                </div>
              </div>

              {/* OTPs if available */}
              {(selectedBooking.start_otp || selectedBooking.end_otp) && (
                <div className="p-2.5 bg-slate-900 text-white rounded-xl flex justify-around font-mono text-xs">
                  <span>Start OTP: <strong>{selectedBooking.start_otp || '-'}</strong></span>
                  <span>End OTP: <strong>{selectedBooking.end_otp || '-'}</strong></span>
                </div>
              )}

              {selectedBooking.cancellation_reason && (
                <div className="p-2.5 bg-red-50 text-red-900 rounded-xl border border-red-200">
                  <span className="font-bold">Cancellation Info:</span> {selectedBooking.cancellation_reason}
                  {selectedBooking.cancelled_by && <span> (By: {selectedBooking.cancelled_by})</span>}
                </div>
              )}
            </div>

            {/* Administrative Action Footer */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                onClick={() => setSelectedBooking(null)}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl"
              >
                Close
              </button>

              {selectedBooking.status !== 'cancelled' && selectedBooking.status !== 'completed' && (
                <button
                  onClick={() => setShowAdminCancelModal(true)}
                  className="py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow cursor-pointer"
                >
                  Admin Cancel Ride
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CONFIRM ADMIN CANCEL */}
      {showAdminCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-red-600">
              <AlertTriangle className="w-6 h-6 text-red-600 shrink-0" />
              <h3 className="text-base font-black text-slate-900">
                Cancel Ride Administratively
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              This will mark the ride as cancelled by platform admin and notify both parties.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Administrative Reason / Dispute Resolution:
              </label>
              <textarea
                rows={3}
                value={adminCancelReason}
                onChange={(e) => setAdminCancelReason(e.target.value)}
                placeholder="Reason for administrative cancellation..."
                className="w-full p-2.5 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowAdminCancelModal(false)}
                className="flex-1 py-2 px-3 bg-slate-100 text-slate-700 font-black text-xs rounded-xl"
              >
                Back
              </button>
              <button
                onClick={handleAdminCancelBooking}
                className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow cursor-pointer"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: OWNER KYC REVIEW */}
      {selectedOwnerDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900">
                Review Owner KYC Dossier
              </h3>
              <button
                onClick={() => setSelectedOwnerDoc(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <p className="font-black text-sm text-slate-900">{selectedOwnerDoc.owner_name}</p>
                <p className="text-slate-600 font-mono">{selectedOwnerDoc.owner_phone}</p>
                <p className="text-slate-500">{selectedOwnerDoc.village}, {selectedOwnerDoc.district}</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
                  <span className="font-bold text-slate-700">Aadhaar Card:</span>
                  <span className="font-mono font-black text-slate-900">{selectedOwnerDoc.aadhaar_number}</span>
                </div>
                <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
                  <span className="font-bold text-slate-700">Commercial Driving License:</span>
                  <span className="font-mono font-black text-slate-900">{selectedOwnerDoc.driving_license_number}</span>
                </div>
                <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
                  <span className="font-bold text-slate-700">Tractor Registration (RC):</span>
                  <span className="font-mono font-black text-emerald-800">{selectedOwnerDoc.tractor_rc_number}</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Verification Notes / Remarks:
                </label>
                <input
                  type="text"
                  value={kycNotes}
                  onChange={(e) => setKycNotes(e.target.value)}
                  placeholder="e.g. All documents verified against Vahan & UIDAI database"
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => handleVerifyOwnerKyc(selectedOwnerDoc.owner_id, 'rejected')}
                className="flex-1 py-2.5 px-3 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-black text-xs rounded-xl"
              >
                Reject KYC
              </button>
              <button
                onClick={() => handleVerifyOwnerKyc(selectedOwnerDoc.owner_id, 'approved')}
                className="flex-1 py-2.5 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow cursor-pointer"
              >
                Approve KYC & Onboard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: DISPUTE RESOLUTION */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900">
                Resolve Complaint Ticket
              </h3>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-bold text-slate-900">{selectedComplaint.subject}</p>
              <p className="text-slate-600">{selectedComplaint.description}</p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Resolution Notes & Settlement Summary:
              </label>
              <textarea
                rows={3}
                value={disputeNotes}
                onChange={(e) => setDisputeNotes(e.target.value)}
                placeholder="Details of agreement between farmer and owner..."
                className="w-full p-2.5 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setSelectedComplaint(null)}
                className="flex-1 py-2 px-3 bg-slate-100 text-slate-700 font-black text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={() => handleUpdateDispute(selectedComplaint.id, 'resolved')}
                className="flex-1 py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow cursor-pointer"
              >
                Mark as Resolved
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: SUSPEND USER CONFIRMATION */}
      {showSuspendModal && selectedUserForAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-red-600">
              <Lock className="w-6 h-6 text-red-600 shrink-0" />
              <h3 className="text-base font-black text-slate-900">
                Suspend User Account
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              Suspending <strong>{selectedUserForAudit.full_name}</strong> will block them from making new bookings or accepting orders until reactivated.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Suspension Reason:
              </label>
              <textarea
                rows={3}
                value={suspensionReason}
                onChange={(e) => setSuspensionReason(e.target.value)}
                placeholder="Reason for suspending this account..."
                className="w-full p-2.5 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => {
                  setShowSuspendModal(false);
                  setSelectedUserForAudit(null);
                }}
                className="flex-1 py-2 px-3 bg-slate-100 text-slate-700 font-black text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSuspend}
                className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow cursor-pointer"
              >
                Confirm Suspend
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
