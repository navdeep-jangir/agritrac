import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { TractorCard } from '@/components/tractor/TractorCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatDate, formatCurrency } from '@/lib/utils';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import { FarmerSuspensionBanner } from '@/components/common/FarmerSuspensionBanner';
import { FieldSizeCalculator } from '@/components/farmer/FieldSizeCalculator';
import { VoiceBookingAssistant } from '@/components/farmer/VoiceBookingAssistant';
import { BookingReceiptModal } from '@/components/farmer/BookingReceiptModal';
import { LiveTrackingModal } from '@/components/booking/LiveTrackingModal';
import { Booking, TractorListing } from '@/types/database';
import {
  Tractor,
  Search,
  MapPin,
  Calendar,
  Clock,
  PhoneCall,
  ArrowRight,
  Sparkles,
  Globe,
  CheckCircle2,
  AlertCircle,
  Phone,
  ChevronRight,
  Heart,
  Star,
  Receipt,
  RotateCcw,
  SlidersHorizontal,
  Wrench,
  Calculator,
  Mic,
  X,
  Navigation,
  ThumbsUp,
  AlertTriangle
} from 'lucide-react';

type TabType = 'tractors' | 'implements' | 'bookings' | 'favourites' | 'calculator' | 'voice';
type BookingFilterTab = 'all' | 'active' | 'completed' | 'cancelled';

export const FarmerDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { language, setShowOnboardingModal } = useLanguage();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<TabType>('tractors');
  const [bookingTab, setBookingTab] = useState<BookingFilterTab>('active');

  // Search & Filters for Tractors
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHpTier, setSelectedHpTier] = useState<string>('all');
  const [selectedImplementFilter, setSelectedImplementFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'distance' | 'price_low' | 'price_high' | 'rating' | 'hp'>('distance');
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);

  // Modals
  const [receiptBooking, setReceiptBooking] = useState<Booking | null>(null);
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [cancelModalBooking, setCancelModalBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('Schedule changed / मौसम बदल गया');
  const [trackingBookingId, setTrackingBookingId] = useState<string | null>(null);

  // Re-fetch trigger state
  const [refreshKey, setRefreshKey] = useState(0);

  const farmerBookings = useMemo(() => {
    return user ? AgritracStore.getFarmerBookings(user.id) : [];
  }, [user, refreshKey]);

  const activeBookings = useMemo(() => {
    return farmerBookings.filter((b) =>
      ['pending', 'accepted', 'confirmed', 'driver_assigned', 'on_the_way', 'in_progress'].includes(b.status)
    );
  }, [farmerBookings]);

  const completedBookings = useMemo(() => {
    return farmerBookings.filter((b) => b.status === 'completed');
  }, [farmerBookings]);

  const cancelledBookings = useMemo(() => {
    return farmerBookings.filter((b) => b.status === 'cancelled' || b.status === 'rejected');
  }, [farmerBookings]);

  const latestActiveBooking = activeBookings[0];

  // All active/approved tractors
  const allTractors = useMemo(() => {
    return AgritracStore.getTractors().filter((t) => t.status === 'active' || t.status === 'paused');
  }, [refreshKey]);

  // Favourites
  const favouriteIds = useMemo(() => {
    return user ? AgritracStore.getFavourites(user.id) : [];
  }, [user, refreshKey]);

  const favouriteTractors = useMemo(() => {
    return allTractors.filter((t) => favouriteIds.includes(t.id));
  }, [allTractors, favouriteIds]);

  // Reviews map to check if booking is reviewed
  const userReviews = useMemo(() => {
    return AgritracStore.getReviews();
  }, [refreshKey]);

  // Filtered & Sorted Tractors
  const filteredTractors = useMemo(() => {
    let list = [...allTractors];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.brand.toLowerCase().includes(q) ||
          t.model.toLowerCase().includes(q) ||
          t.location_village.toLowerCase().includes(q) ||
          t.district.toLowerCase().includes(q) ||
          t.implements.some((imp) => imp.toLowerCase().includes(q))
      );
    }

    if (selectedHpTier !== 'all') {
      if (selectedHpTier === '35-45') list = list.filter((t) => t.horsepower >= 35 && t.horsepower <= 45);
      else if (selectedHpTier === '45-55') list = list.filter((t) => t.horsepower > 45 && t.horsepower <= 55);
      else if (selectedHpTier === '55+') list = list.filter((t) => t.horsepower > 55);
    }

    if (selectedImplementFilter !== 'all') {
      list = list.filter((t) =>
        t.implements.some((imp) => imp.toLowerCase().includes(selectedImplementFilter.toLowerCase()))
      );
    }

    if (availableOnly) {
      list = list.filter((t) => t.status === 'active');
    }

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'price_low') return a.hourly_rate - b.hourly_rate;
      if (sortBy === 'price_high') return b.hourly_rate - a.hourly_rate;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'hp') return b.horsepower - a.horsepower;
      // Default: distance
      const distA = a.distance_km || 5;
      const distB = b.distance_km || 5;
      return distA - distB;
    });

    return list;
  }, [allTractors, searchQuery, selectedHpTier, selectedImplementFilter, availableOnly, sortBy]);

  // Agricultural Implements showcase
  const AGRICULTURAL_IMPLEMENTS = [
    {
      id: 'Rotavator',
      nameHi: 'रोटावेटर (Rotavator)',
      nameEn: 'Rotavator',
      rate: 250,
      image: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=600&q=80',
      descriptionHi: 'मिट्टी को बारीक करने और धान/गेहूं की बुवाई पूर्व खेत तैयारी के लिए सर्वोत्तम।',
      descriptionEn: 'Finely tills soil, breaks clods and mixes crop residue efficiently.'
    },
    {
      id: 'Cultivator',
      nameHi: 'कल्टीवेटर (Cultivator)',
      nameEn: 'Cultivator',
      rate: 150,
      image: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=600&q=80',
      descriptionHi: 'प्राथमिक जुताई, खरपतवार नियंत्रण व मिट्टी में हवा के संचरण हेतु उपयोगी।',
      descriptionEn: 'Essential for secondary tillage, weeding, and seedbed aerating.'
    },
    {
      id: 'Plough',
      nameHi: 'एमबी प्लाउ (MB Plough)',
      nameEn: 'Mould Board Plough',
      rate: 180,
      image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80',
      descriptionHi: 'गहरी जुताई के लिए आदर्श जो निचली सख्त मिट्टी को पलटकर उपजाऊ बनाती है।',
      descriptionEn: 'Deep soil turning and inversion for breaking hardpan layers.'
    },
    {
      id: 'Seed Drill',
      nameHi: 'सीड ड्रिल (Seed Drill)',
      nameEn: 'Zero Till Seed Drill',
      rate: 200,
      image: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80',
      descriptionHi: 'सटीक दूरी व गहराई पर बीज और खाद की एक साथ बुवाई हेतु सक्षम।',
      descriptionEn: 'Precision seed and fertilizer placement with minimal soil disturbance.'
    }
  ];

  // Voice Assistant callback (sync filters without switching away from the AI results view)
  const handleVoiceQuery = (_text: string, parsed?: { implement?: string; duration?: number; hp?: string }) => {
    if (parsed?.implement) {
      setSelectedImplementFilter(parsed.implement);
    }
    if (parsed?.hp) {
      setSelectedHpTier(parsed.hp);
    }
  };

  // Field size calculator callback
  const handleCalculatorEstimate = (est: { acres: number; hours: number; implement: string; hpRange: string }) => {
    setActiveTab('tractors');
    if (est.implement) {
      setSelectedImplementFilter(est.implement);
    }
    if (est.hpRange) {
      setSelectedHpTier(est.hpRange);
    }
  };

  // Review submission
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking || !user) return;

    AgritracStore.addReview({
      booking_id: reviewBooking.id,
      tractor_id: reviewBooking.tractor_id,
      farmer_id: user.id,
      farmer_name: user.full_name || 'Farmer',
      farmer_village: user.village || 'Rampur',
      rating: reviewRating,
      comment: reviewComment.trim() || 'बहुत अच्छी सर्विस। समय पर काम पूरा हुआ।'
    });

    setReviewBooking(null);
    setReviewComment('');
    setReviewRating(5);
    setRefreshKey((k) => k + 1);
  };

  // Cancellation handler
  const handleConfirmCancel = () => {
    if (!cancelModalBooking) return;

    AgritracStore.updateBookingStatus(cancelModalBooking.id, 'cancelled', cancelReason, 'farmer');

    setCancelModalBooking(null);
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] pb-28 lg:pb-16 font-sans">
      {/* Top Header */}
      <div className="bg-[#12452A] text-white pt-7 pb-12 px-4 sm:px-6 lg:px-8 border-b border-emerald-900/50">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-800/80 rounded-full text-emerald-200 text-[11px] font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#F4C542]" />
              <span>{isHi ? 'सत्यापित किसान पोर्टल' : 'Verified Farmer Portal'}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {isHi
                ? `राम राम, ${user?.full_name || 'किसान साथी'}!`
                : `Namaste, ${user?.full_name || 'Farmer'}!`}
            </h1>

            <div className="mt-1 flex items-center gap-2 text-xs text-emerald-200 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#F4C542] shrink-0" />
              <span>
                {user?.village || 'रामपुर'}, {user?.district || 'करनाल'}
              </span>
              <span>•</span>
              <button
                onClick={() => setShowOnboardingModal(true)}
                className="text-amber-300 font-bold hover:underline"
              >
                {isHi ? 'भाषा: हिन्दी' : 'Lang: English'}
              </button>
            </div>
          </div>

          {/* Quick Book CTA */}
          <button
            onClick={() => setActiveTab('tractors')}
            className="py-3 px-5 bg-[#F4C542] hover:bg-amber-400 text-slate-950 font-black rounded-2xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <Tractor className="w-4 h-4 text-slate-950" />
            <span>{isHi ? 'ट्रैक्टर बुक करें' : 'Book a Tractor'}</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-6">
        {/* Account Suspension Banner */}
        <FarmerSuspensionBanner onReactivated={() => setRefreshKey((k) => k + 1)} />

        {/* Reliability Tracker & Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Cancellation Reliability Card */}
          <div className="md:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                  {isHi ? 'राइड विश्वसनीयता ट्रैकर (5-रद्दीकरण नियम):' : 'Ride Reliability Tracker:'}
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
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {isHi
                  ? 'लगातार 5 बार राइड रद्द करने पर खाता निलंबित हो जाएगा। 1 राइड पूरी करने पर काउंटर तुरंत 0 हो जाता है।'
                  : '5 consecutive cancellations suspends account. 1 completed ride immediately resets counter to 0.'}
              </p>
            </div>

            <div className="flex items-center gap-2 mt-4">
              {[1, 2, 3, 4, 5].map((slot) => {
                const count = user?.consecutive_cancellations || 0;
                const isFilled = count >= slot;
                return (
                  <div
                    key={slot}
                    className={`flex-1 h-3 rounded-full transition-all ${
                      isFilled
                        ? count >= 5
                          ? 'bg-red-600'
                          : count >= 3
                          ? 'bg-amber-500'
                          : 'bg-amber-400'
                        : 'bg-slate-200'
                    }`}
                    title={`Cancellation ${slot}/5`}
                  />
                );
              })}
            </div>
          </div>

          {/* KPI Stats */}
          <div className="md:col-span-5 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs grid grid-cols-3 gap-2 text-center items-center">
            <button
              onClick={() => {
                setActiveTab('bookings');
                setBookingTab('all');
              }}
              className="text-center hover:opacity-80 transition cursor-pointer"
            >
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('dashboard.totalBookings')}
              </span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5 block">
                {farmerBookings.length}
              </span>
            </button>

            <button
              onClick={() => {
                setActiveTab('bookings');
                setBookingTab('active');
              }}
              className="text-center border-x border-slate-100 px-1 hover:opacity-80 transition cursor-pointer"
            >
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('dashboard.activeBookings')}
              </span>
              <span className="text-xl sm:text-2xl font-black text-emerald-700 mt-0.5 block">
                {activeBookings.length}
              </span>
            </button>

            <button
              onClick={() => {
                setActiveTab('bookings');
                setBookingTab('completed');
              }}
              className="text-center hover:opacity-80 transition cursor-pointer"
            >
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('dashboard.completedBookings')}
              </span>
              <span className="text-xl sm:text-2xl font-black text-amber-600 mt-0.5 block">
                {completedBookings.length}
              </span>
            </button>
          </div>
        </div>

        {/* Active Booking Banner */}
        {latestActiveBooking && (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-emerald-500 shadow-lg space-y-4 animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping inline-block" />
                <span>{isHi ? 'चालू राइड / सक्रिय बुकिंग' : 'Live Active Booking'}</span>
              </span>
              <StatusBadge status={latestActiveBooking.status} />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={
                    (latestActiveBooking.tractor?.images && latestActiveBooking.tractor.images[0]) ||
                    DEFAULT_TRACTOR_IMAGE
                  }
                  alt={latestActiveBooking.tractor?.model}
                  className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-slate-200"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                  }}
                />
                <div>
                  <h3 className="font-black text-base sm:text-lg text-slate-900 leading-tight">
                    {latestActiveBooking.tractor?.brand} {latestActiveBooking.tractor?.model} ({latestActiveBooking.tractor?.horsepower} HP)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatDate(latestActiveBooking.work_date, language)} • {latestActiveBooking.start_time} ({latestActiveBooking.duration_hours}h)
                  </p>
                  <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                    {isHi ? 'मालिक' : 'Owner'}: {latestActiveBooking.tractor?.owner_name || 'Fleet Operator'} • {latestActiveBooking.tractor?.owner_phone || '+91 98765 43210'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {['confirmed', 'in_progress'].includes(latestActiveBooking.status) && (
                  <button
                    type="button"
                    onClick={() => setTrackingBookingId(latestActiveBooking.id)}
                    className="py-2.5 px-4 bg-[#143D24] hover:bg-[#0c2817] text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>📍</span>
                    <span>{isHi ? 'लाइव ट्रैक' : 'Track Live'}</span>
                  </button>
                )}
                <Link
                  to={`/booking/${latestActiveBooking.id}/track`}
                  className="py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  <Navigation className="w-4 h-4" />
                  <span>{isHi ? 'विवरण' : 'Details'}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setReceiptBooking(latestActiveBooking)}
                  className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                  title="Receipt"
                >
                  <Receipt className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Feature Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: 'tractors', label: isHi ? 'पास के उपलब्ध ट्रैक्टर' : 'Nearby Tractors', icon: Tractor },
            { id: 'implements', label: isHi ? 'कृषि उपकरण' : 'Agricultural Implements', icon: Wrench },
            { id: 'bookings', label: isHi ? `मेरी राइड्स (${farmerBookings.length})` : `My Rides (${farmerBookings.length})`, icon: Calendar },
            { id: 'favourites', label: isHi ? `पसंदीदा (${favouriteTractors.length})` : `Favourites (${favouriteTractors.length})`, icon: Heart },
            { id: 'calculator', label: isHi ? 'खेत कैलकुलेटर' : 'Field Calculator', icon: Calculator },
            { id: 'voice', label: isHi ? 'बोलकर खोजें' : 'Voice Assistant', icon: Mic }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`py-3 px-4 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 whitespace-nowrap transition-all shadow-xs cursor-pointer ${
                  isActive
                    ? 'bg-[#143D24] text-white shadow-md'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#F4C542]' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: NEARBY TRACTORS */}
        {activeTab === 'tractors' && (
          <div className="space-y-6">
            {/* Search, Filter & Sort Controls */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                {/* Search Bar */}
                <div className="sm:col-span-6 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isHi
                        ? 'ट्रैक्टर मॉडल, गाँव या उपकरण खोजें (उदा. Mahindra, रोटावेटर)...'
                        : 'Search by model, brand, village, or implement...'
                    }
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* HP Tier Filter */}
                <div className="sm:col-span-3">
                  <select
                    value={selectedHpTier}
                    onChange={(e) => setSelectedHpTier(e.target.value)}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  >
                    <option value="all">{isHi ? 'सभी HP क्षमता' : 'All Horsepower'}</option>
                    <option value="35-45">35 - 45 HP</option>
                    <option value="45-55">45 - 55 HP</option>
                    <option value="55+">55+ HP (Heavy)</option>
                  </select>
                </div>

                {/* Sorting */}
                <div className="sm:col-span-3">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  >
                    <option value="distance">{isHi ? 'दूरी: सबसे निकट' : 'Distance: Nearest'}</option>
                    <option value="price_low">{isHi ? 'किराया: कम से ज्यादा' : 'Price: Low to High'}</option>
                    <option value="price_high">{isHi ? 'किराया: ज्यादा से कम' : 'Price: High to Low'}</option>
                    <option value="rating">{isHi ? 'रेटिंग: उच्चतम' : 'Rating: Top Rated'}</option>
                    <option value="hp">{isHi ? 'अश्वशक्ति: सर्वाधिक' : 'Power: Highest HP'}</option>
                  </select>
                </div>
              </div>

              {/* Implement Chips & Availability Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-extrabold uppercase text-slate-400 mr-1">
                    {isHi ? 'उपकरण फ़िल्टर:' : 'Implement:'}
                  </span>
                  {['all', 'Rotavator', 'Cultivator', 'Plough', 'Seed Drill'].map((imp) => (
                    <button
                      key={imp}
                      type="button"
                      onClick={() => setSelectedImplementFilter(imp)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                        selectedImplementFilter === imp
                          ? 'bg-emerald-800 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {imp === 'all' ? (isHi ? 'सभी उपकरण' : 'All') : imp}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={availableOnly}
                    onChange={(e) => setAvailableOnly(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-800 focus:ring-emerald-700 w-4 h-4 accent-emerald-700"
                  />
                  <span className="text-xs font-bold text-slate-700">
                    {isHi ? 'केवल अभी उपलब्ध (🟢 Available)' : 'Available Now Only'}
                  </span>
                </label>
              </div>
            </div>

            {/* Tractors Grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs sm:text-sm font-extrabold text-slate-600">
                  {isHi ? `कुल ${filteredTractors.length} ट्रैक्टर उपलब्ध हैं` : `Showing ${filteredTractors.length} tractors near you`}
                </p>
                {(searchQuery || selectedHpTier !== 'all' || selectedImplementFilter !== 'all' || availableOnly) && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedHpTier('all');
                      setSelectedImplementFilter('all');
                      setAvailableOnly(false);
                    }}
                    className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{isHi ? 'फ़िल्टर हटाएं' : 'Reset filters'}</span>
                  </button>
                )}
              </div>

              {filteredTractors.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {filteredTractors.map((tractor) => (
                    <TractorCard
                      key={tractor.id}
                      tractor={tractor}
                      onFavoriteToggle={() => setRefreshKey((k) => k + 1)}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
                  <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                    <Tractor className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900">
                    {isHi ? 'कोई ट्रैक्टर नहीं मिला' : 'No Tractors Found'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                    {isHi
                      ? 'कृपया खोज शब्द बदलें या फ़िल्टर रीसेट करें।'
                      : 'Try broadening your search or adjusting filters to see available fleet.'}
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedHpTier('all');
                      setSelectedImplementFilter('all');
                      setAvailableOnly(false);
                    }}
                    className="px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-black"
                  >
                    {isHi ? 'सभी ट्रैक्टर देखें' : 'View All Tractors'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: AGRICULTURAL IMPLEMENTS */}
        {activeTab === 'implements' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
              <div className="max-w-2xl mb-6">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                  {isHi ? 'आधुनिक कृषि यंत्र' : 'Agri-Equipment'}
                </span>
                <h2 className="text-2xl font-black text-slate-900 mt-2">
                  {isHi ? 'अपनी फसल व कार्य के अनुसार उपकरण चुनें' : 'Agricultural Implements & Specialized Tools'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {isHi
                    ? 'ट्रैक्टर बुकिंग के साथ अतिरिक्त उपकरण जोड़ें। पारदर्शी प्रति घंटा दरें, डीजल एवं प्रशिक्षित ऑपरेटर सहित।'
                    : 'Select additional heavy implements with transparent hourly rates. Includes driver and equipment maintenance.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {AGRICULTURAL_IMPLEMENTS.map((imp) => (
                  <div
                    key={imp.id}
                    className="rounded-3xl border border-slate-200 overflow-hidden bg-slate-50/50 hover:bg-white hover:shadow-lg transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="relative aspect-16/9 overflow-hidden bg-slate-200">
                        <img
                          src={imp.image}
                          alt={imp.nameEn}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <div className="absolute top-3 right-3 bg-black/75 backdrop-blur-md px-3 py-1 rounded-xl text-white font-mono font-black text-xs border border-white/20">
                          +₹{imp.rate}/hr
                        </div>
                      </div>

                      <div className="p-5 space-y-2">
                        <h3 className="text-lg font-black text-slate-900">
                          {isHi ? imp.nameHi : imp.nameEn}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {isHi ? imp.descriptionHi : imp.descriptionEn}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedImplementFilter(imp.id);
                          setActiveTab('tractors');
                        }}
                        className="w-full py-2.5 px-4 bg-[#143D24] hover:bg-[#0c2817] text-white font-black text-xs rounded-xl shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>{isHi ? `${imp.id} वाले ट्रैक्टर देखें` : `Find Tractors with ${imp.nameEn}`}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MY BOOKINGS & HISTORY */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            {/* Filter Sub-Tabs */}
            <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto">
                {[
                  { id: 'all', label: isHi ? `सभी (${farmerBookings.length})` : `All (${farmerBookings.length})` },
                  { id: 'active', label: isHi ? `सक्रिय (${activeBookings.length})` : `Active (${activeBookings.length})` },
                  { id: 'completed', label: isHi ? `पूर्ण (${completedBookings.length})` : `Completed (${completedBookings.length})` },
                  { id: 'cancelled', label: isHi ? `रद्द (${cancelledBookings.length})` : `Cancelled (${cancelledBookings.length})` }
                ].map((bTab) => (
                  <button
                    key={bTab.id}
                    onClick={() => setBookingTab(bTab.id as BookingFilterTab)}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                      bookingTab === bTab.id
                        ? 'bg-[#143D24] text-white shadow'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {bTab.label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-slate-500 font-semibold self-end sm:self-center">
                {isHi ? 'रसीद व विवरण हेतु कार्ड पर क्लिक करें' : 'Click receipt icon to download invoice'}
              </div>
            </div>

            {/* Bookings List */}
            {(() => {
              const displayList =
                bookingTab === 'active'
                  ? activeBookings
                  : bookingTab === 'completed'
                  ? completedBookings
                  : bookingTab === 'cancelled'
                  ? cancelledBookings
                  : farmerBookings;

              if (displayList.length === 0) {
                return (
                  <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
                    <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
                    <h3 className="text-lg font-black text-slate-900">
                      {isHi ? 'इस श्रेणी में कोई बुकिंग नहीं है' : 'No Bookings in this Category'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {isHi ? 'नया ट्रैक्टर बुक करने के लिए पास के ट्रैक्टर देखें।' : 'Book a tractor from nearby fleet to get started.'}
                    </p>
                    <button
                      onClick={() => setActiveTab('tractors')}
                      className="px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-black"
                    >
                      {isHi ? 'ट्रैक्टर खोजें' : 'Browse Tractors'}
                    </button>
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  {displayList.map((booking) => {
                    const hasReviewed = userReviews.some((r) => r.booking_id === booking.id);
                    const canCancel =
                      booking.status === 'pending' ||
                      booking.status === 'accepted' ||
                      booking.status === 'confirmed';

                    return (
                      <div
                        key={booking.id}
                        className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-black text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                              #{booking.id.toUpperCase().slice(-6)}
                            </span>
                            <span className="text-xs text-slate-500 font-semibold">
                              {formatDate(booking.created_at || booking.work_date, language)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <StatusBadge status={booking.status} />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                          {/* Tractor summary */}
                          <div className="md:col-span-5 flex items-center gap-3.5">
                            <img
                              src={
                                (booking.tractor?.images && booking.tractor.images[0]) ||
                                DEFAULT_TRACTOR_IMAGE
                              }
                              alt={booking.tractor?.model}
                              className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-slate-200"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                              }}
                            />
                            <div>
                              <h4 className="font-black text-base text-slate-900 leading-snug">
                                {booking.tractor?.brand} {booking.tractor?.model}
                              </h4>
                              <p className="text-xs text-slate-500 font-mono mt-0.5">
                                {booking.tractor?.horsepower} HP • {booking.tractor?.registration_number || 'RJ-14-EA-4521'}
                              </p>
                              <p className="text-xs text-emerald-800 font-semibold mt-0.5">
                                {isHi ? 'मालिक' : 'Owner'}: {booking.tractor?.owner_name || 'Fleet Owner'}
                              </p>
                            </div>
                          </div>

                          {/* Work Schedule & Location */}
                          <div className="md:col-span-4 space-y-1 text-xs">
                            <div className="flex items-center gap-1.5 text-slate-700">
                              <Calendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                              <span className="font-bold">{formatDate(booking.work_date, language)}</span>
                              <span>•</span>
                              <span>{booking.start_time}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-600">
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{booking.duration_hours} {isHi ? 'घंटे' : 'hours'}</span>
                              <span>•</span>
                              <span>{booking.with_driver ? (isHi ? 'ड्राइवर सहित' : 'With driver') : (isHi ? 'सेल्फ-ड्राइव' : 'Self-drive')}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-600 truncate">
                              <MapPin className="w-3.5 h-3.5 text-[#F4C542] shrink-0" />
                              <span className="truncate">{booking.work_location}</span>
                            </div>
                          </div>

                          {/* Price & Action Buttons */}
                          <div className="md:col-span-3 flex flex-col items-start md:items-end justify-between gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                            <div className="text-left md:text-right">
                              <span className="text-[10px] text-slate-400 font-bold block uppercase">
                                {isHi ? 'कुल किराया' : 'Total Fare'}
                              </span>
                              <span className="text-xl font-black font-mono text-emerald-800">
                                {formatCurrency(booking.total_amount)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {/* Download Receipt */}
                              <button
                                type="button"
                                onClick={() => setReceiptBooking(booking)}
                                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs rounded-xl flex items-center gap-1 transition cursor-pointer"
                                title="Download Tax Invoice"
                              >
                                <Receipt className="w-3.5 h-3.5 text-slate-600" />
                                <span>{isHi ? 'रसीद' : 'Receipt'}</span>
                              </button>

                              {/* Live Tracking Map Modal for confirmed & in_progress */}
                              {['confirmed', 'in_progress'].includes(booking.status) && (
                                <button
                                  type="button"
                                  onClick={() => setTrackingBookingId(booking.id)}
                                  className="px-3 py-1.5 bg-[#143D24] hover:bg-[#0c2817] text-white font-black text-xs rounded-xl flex items-center gap-1 transition shadow-xs cursor-pointer"
                                >
                                  <span>📍</span>
                                  <span>{isHi ? 'लाइव ट्रैक' : 'Track Live'}</span>
                                </button>
                              )}

                              {/* Booking Details Link */}
                              {['confirmed', 'driver_assigned', 'on_the_way', 'in_progress'].includes(booking.status) && (
                                <Link
                                  to={`/booking/${booking.id}/track`}
                                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl flex items-center gap-1 transition shadow-xs"
                                >
                                  <Navigation className="w-3.5 h-3.5" />
                                  <span>{isHi ? 'विवरण' : 'Track'}</span>
                                </Link>
                              )}

                              {/* Review if completed */}
                              {booking.status === 'completed' && (
                                <button
                                  type="button"
                                  onClick={() => setReviewBooking(booking)}
                                  disabled={hasReviewed}
                                  className={`px-3 py-1.5 font-black text-xs rounded-xl flex items-center gap-1 transition ${
                                    hasReviewed
                                      ? 'bg-amber-100 text-amber-800 cursor-default'
                                      : 'bg-amber-400 hover:bg-amber-500 text-slate-950 cursor-pointer shadow-xs'
                                  }`}
                                >
                                  <Star className={`w-3.5 h-3.5 ${hasReviewed ? 'fill-amber-600' : ''}`} />
                                  <span>{hasReviewed ? (isHi ? 'रेटेड ✓' : 'Rated ✓') : (isHi ? 'रेट करें' : 'Review')}</span>
                                </button>
                              )}

                              {/* Cancel if eligible */}
                              {canCancel && (
                                <button
                                  type="button"
                                  onClick={() => setCancelModalBooking(booking)}
                                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-black text-xs rounded-xl border border-red-200 transition cursor-pointer"
                                >
                                  {isHi ? 'रद्द करें' : 'Cancel'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 4: SAVED FAVOURITES */}
        {activeTab === 'favourites' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                  <span>{isHi ? 'आपके पसंदीदा ट्रैक्टर' : 'Saved Favourite Tractors'}</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {isHi ? 'दिल के आइकॉन पर क्लिक करके सहेजे गए ट्रैक्टर यहां दिखते हैं।' : 'Quickly access and book tractors you marked with heart.'}
                </p>
              </div>

              <span className="text-xs font-bold text-slate-400">
                {favouriteTractors.length} {isHi ? 'सहेजे गए' : 'saved'}
              </span>
            </div>

            {favouriteTractors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {favouriteTractors.map((tractor) => (
                  <TractorCard
                    key={tractor.id}
                    tractor={tractor}
                    onFavoriteToggle={() => setRefreshKey((k) => k + 1)}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
                <Heart className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="text-lg font-black text-slate-900">
                  {isHi ? 'कोई पसंदीदा ट्रैक्टर नहीं है' : 'No Favourites Saved Yet'}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {isHi
                    ? 'ट्रैक्टर कार्ड पर दिए गए दिल (❤️) के आइकॉन को दबाकर पसंदीदा सूची में जोड़ें।'
                    : 'Click the heart icon on any tractor card to keep it saved here for fast re-booking.'}
                </p>
                <button
                  onClick={() => setActiveTab('tractors')}
                  className="px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-black cursor-pointer"
                >
                  {isHi ? 'ट्रैक्टर ब्राउज़ करें' : 'Browse Tractors'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: FIELD SIZE & COST CALCULATOR */}
        {activeTab === 'calculator' && (
          <FieldSizeCalculator onBookWithEstimate={handleCalculatorEstimate} />
        )}

        {/* TAB 6: VOICE ASSISTANT */}
        {activeTab === 'voice' && (
          <VoiceBookingAssistant onApplyVoiceQuery={handleVoiceQuery} />
        )}

        {/* Toll-free Farmer Helpline Support Bar */}
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0">
              <PhoneCall className="w-6 h-6 text-amber-900" />
            </div>
            <div>
              <h4 className="font-black text-sm text-slate-900">
                {isHi ? 'फोन पर ट्रैक्टर बुक करें (किसान सहायता)' : 'Book Tractor by Phone (Farmer Aid)'}
              </h4>
              <p className="text-xs text-slate-600">
                {isHi ? 'टोल-फ्री किसान हेल्पलाइन: 1800-889-AGRI (सुबह 6:00 से रात 10:00)' : 'Toll-free Farmer Helpline: 1800-889-AGRI (6 AM to 10 PM)'}
              </p>
            </div>
          </div>

          <a
            href="tel:18008892474"
            className="py-2.5 px-4 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl shrink-0 flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Phone className="w-4 h-4" />
            <span>{isHi ? '1800-889-AGRI पर कॉल करें' : 'Call 1800-889-AGRI'}</span>
          </a>
        </div>
      </div>

      {/* Booking Receipt Tax Invoice Modal */}
      {receiptBooking && (
        <BookingReceiptModal booking={receiptBooking} onClose={() => setReceiptBooking(null)} />
      )}

      {/* Uber-Style Live Tractor Tracking Modal */}
      {trackingBookingId && (
        <LiveTrackingModal
          bookingId={trackingBookingId}
          isOpen={!!trackingBookingId}
          onClose={() => setTrackingBookingId(null)}
        />
      )}

      {/* Ratings & Review Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">
                {isHi ? 'अपनी राइड को रेट करें' : 'Rate Your Tractor Experience'}
              </h3>
              <button
                type="button"
                onClick={() => setReviewBooking(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              {reviewBooking.tractor?.brand} {reviewBooking.tractor?.model} • {formatDate(reviewBooking.work_date, language)}
            </p>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {isHi ? 'स्टार रेटिंग:' : 'Star Rating:'}
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 hover:scale-110 transition cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= reviewRating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-black text-slate-700 ml-2">
                    {reviewRating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  {isHi ? 'आपकी प्रतिक्रिया (Comment):' : 'Feedback & Comments:'}
                </label>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder={
                    isHi
                      ? 'ट्रैक्टर की स्थिति, ड्राइवर का व्यवहार और काम कैसा रहा?'
                      : 'How was the tractor performance and operator behavior?'
                  }
                  className="w-full p-3 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewBooking(null)}
                  className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-[#143D24] hover:bg-[#0c2817] text-white font-black text-xs rounded-xl shadow cursor-pointer"
                >
                  {isHi ? 'रिव्यू सबमिट करें' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-2xl bg-red-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-lg font-black text-slate-900">
                {isHi ? 'राइड रद्द करने की पुष्टि' : 'Confirm Ride Cancellation'}
              </h3>
            </div>

            <div className="p-3 bg-red-50 rounded-2xl border border-red-200 text-xs text-red-800 space-y-1">
              <p className="font-black">
                {isHi ? 'सावधानी: 5-रद्दीकरण नीति लागू होगी' : 'Notice: 5-Cancellation Rule Applies'}
              </p>
              <p>
                {isHi
                  ? `आपकी वर्तमान रद्दीकरण संख्या ${user?.consecutive_cancellations || 0}/5 है। लगातार 5 बार रद्द करने पर खाता निलंबित हो जाएगा।`
                  : `Your consecutive cancellation counter is at ${user?.consecutive_cancellations || 0}/5. Reaching 5 will suspend your account.`}
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {isHi ? 'रद्द करने का कारण:' : 'Cancellation Reason:'}
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              >
                <option value="Schedule changed / मौसम बदल गया">मौसम बदल गया / कार्य स्थगित</option>
                <option value="Booked by mistake / गलती से बुक हुआ">गलती से बुक हुआ</option>
                <option value="Found alternative / दूसरा ट्रैक्टर मिल गया">दूसरा ट्रैक्टर मिल गया</option>
                <option value="Driver delayed / ड्राइवर नहीं पहुंचा">मालिक / ड्राइवर से संपर्क नहीं हुआ</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalBooking(null)}
                className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl"
              >
                {isHi ? 'वापस जाएं' : 'Keep Booking'}
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow cursor-pointer"
              >
                {isHi ? 'हां, रद्द करें' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
