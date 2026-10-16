import React from 'react';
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
  ChevronRight
} from 'lucide-react';

export const FarmerDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { language, setShowOnboardingModal } = useLanguage();

  const farmerBookings = user ? AgritracStore.getFarmerBookings(user.id) : [];
  const activeBookings = farmerBookings.filter(
    (b) => b.status === 'pending' || b.status === 'confirmed' || b.status === 'in_progress'
  );
  const completedBookings = farmerBookings.filter((b) => b.status === 'completed');

  const latestActiveBooking = activeBookings[0];
  const nearbyTractors = AgritracStore.getTractors().slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F7FAF5] pb-28 lg:pb-16 font-sans">
      {/* Top Simple Rural Header */}
      <div className="bg-[#12452A] text-white pt-7 pb-14 px-4 sm:px-6 lg:px-8 border-b border-emerald-900/50">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-800/80 rounded-full text-emerald-200 text-[11px] font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#F4C542]" />
              <span>{language === 'hi' ? 'सत्यापित किसान' : 'Verified Farmer'}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {language === 'hi'
                ? `राम राम, ${user?.full_name || 'किसान साथी'}!`
                : `Namaste, ${user?.full_name || 'Farmer'}!`}
            </h1>

            <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-200 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#F4C542] shrink-0" />
              <span>
                {user?.village || 'रामपुर'}, {user?.district || 'करनाल'}
              </span>
              <span>•</span>
              <button
                onClick={() => setShowOnboardingModal(true)}
                className="text-amber-300 font-bold hover:underline"
              >
                {language === 'hi' ? 'भाषा: हिन्दी' : 'Lang: English'}
              </button>
            </div>
          </div>

          {/* Primary Quick CTA: Book a Tractor */}
          <Link
            to="/tractors"
            className="py-3 px-5 bg-[#F4C542] hover:bg-amber-400 text-slate-950 font-black rounded-2xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <Tractor className="w-4 h-4 text-slate-950" />
            <span>{language === 'hi' ? 'ट्रैक्टर बुक करें' : 'Book a Tractor'}</span>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 space-y-6">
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
                  className={`w-7 h-3 rounded-full transition-all ${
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

        {/* Active Ride Banner (Uber-style) */}
        {latestActiveBooking ? (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-emerald-500 shadow-lg space-y-4 animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping inline-block" />
                <span>{language === 'hi' ? 'चालू राइड / सक्रिय बुकिंग' : 'Active Booking'}</span>
              </span>
              <StatusBadge status={latestActiveBooking.status} />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={
                    (latestActiveBooking.tractor?.images && latestActiveBooking.tractor.images[0]) ||
                    DEFAULT_TRACTOR_IMAGE
                  }
                  alt={latestActiveBooking.tractor?.model}
                  className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-slate-200"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                  }}
                />
                <div>
                  <h3 className="font-black text-base text-slate-900 leading-tight">
                    {latestActiveBooking.tractor?.brand} {latestActiveBooking.tractor?.model}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatDate(latestActiveBooking.work_date, language)} • {latestActiveBooking.start_time} ({latestActiveBooking.duration_hours}h)
                  </p>
                </div>
              </div>

              <Link
                to={`/booking/${latestActiveBooking.id}/track`}
                className="py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-1.5 shrink-0"
              >
                <span>{language === 'hi' ? 'ट्रैक करें' : 'Track'}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : null}

        {/* Minimal 3-card Stats Bar */}
        <div className="grid grid-cols-3 gap-3 bg-white p-4 rounded-3xl shadow-sm border border-slate-200/90 text-center">
          <div>
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {t('dashboard.totalBookings')}
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5 block">
              {farmerBookings.length}
            </span>
          </div>

          <div className="border-x border-slate-100 px-2">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {t('dashboard.activeBookings')}
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-700 mt-0.5 block">
              {activeBookings.length}
            </span>
          </div>

          <div>
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {t('dashboard.completedBookings')}
            </span>
            <span className="text-xl sm:text-2xl font-black text-amber-600 mt-0.5 block">
              {completedBookings.length}
            </span>
          </div>
        </div>

        {/* Helpline Support Bar */}
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5 text-amber-900" />
            </div>
            <div>
              <h4 className="font-black text-xs sm:text-sm text-slate-900">
                {language === 'hi' ? 'फोन पर ट्रैक्टर बुक करें' : 'Book Tractor by Phone'}
              </h4>
              <p className="text-xs text-slate-600">
                {language === 'hi' ? 'टोल-फ्री किसान हेल्पलाइन: 1800-889-AGRI' : 'Toll-free Farmer Helpline: 1800-889-AGRI'}
              </p>
            </div>
          </div>

          <a
            href="tel:18008892474"
            className="py-2 px-3.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl shrink-0 flex items-center gap-1 shadow-xs cursor-pointer"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'कॉल करें' : 'Call'}</span>
          </a>
        </div>

        {/* Nearby Tractors Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Tractor className="w-5 h-5 text-emerald-700" />
              <span>{language === 'hi' ? 'आपके पास उपलब्ध ट्रैक्टर' : 'Tractors Available Near You'}</span>
            </h2>
            <Link
              to="/tractors"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
            >
              <span>{language === 'hi' ? 'सभी देखें' : 'View All'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {nearbyTractors.map((tractor) => (
              <TractorCard key={tractor.id} tractor={tractor} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
