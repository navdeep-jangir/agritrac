import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  Tractor,
  Phone,
  User,
  LogOut,
  CalendarCheck,
  ChevronDown,
  Layers,
  HelpCircle,
  ShieldAlert,
  Globe
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { t } = useTranslation();
  const { user, role, logout } = useAuth();
  const { language, setLanguage, setShowOnboardingModal } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-slate-200/80 sticky top-[33px] z-30 transition-all shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 sm:h-18">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-[#1F6B3B] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <Tractor className="w-6 h-6 text-[#F4C542]" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black text-[#12452A] tracking-tight">AgriTrac</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {language === 'hi' ? 'ट्रैक्टर बुकिंग' : 'Tractor Booking'}
              </span>
            </div>
          </Link>

          {/* Center Links (Clean & Essential) */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/tractors"
              className={`text-sm font-bold transition-colors ${
                location.pathname === '/tractors' ? 'text-[#1F6B3B]' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('nav.findTractors')}
            </Link>
            <Link
              to="/how-it-works"
              className={`text-sm font-bold transition-colors ${
                location.pathname === '/how-it-works' ? 'text-[#1F6B3B]' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('nav.howItWorks')}
            </Link>
            <Link
              to="/auth/owner"
              className={`text-sm font-bold transition-colors ${
                location.pathname.startsWith('/owner') ? 'text-amber-800 font-extrabold' : 'text-slate-600 hover:text-amber-800'
              }`}
            >
              {t('nav.forOwners')}
            </Link>
          </div>

          {/* Right Action Elements: Phone Helpline, Language Switcher, User Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Toll-free phone link */}
            <a
              href="tel:18008892474"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition-colors"
              title="Farmer Helpline"
            >
              <Phone className="w-3.5 h-3.5 text-[#1F6B3B]" />
              <span>1800-889-AGRI</span>
            </a>

            {/* Language Switcher with 7 Languages */}
            <div className="relative">
              <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setLanguage('hi')}
                  className={`px-2 py-1 text-xs font-black rounded-lg transition-all ${
                    language === 'hi'
                      ? 'bg-[#1F6B3B] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-1 text-xs font-black rounded-lg transition-all ${
                    language === 'en'
                      ? 'bg-[#1F6B3B] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setShowOnboardingModal(true)}
                  className={`px-2 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                    language !== 'hi' && language !== 'en'
                      ? 'bg-[#1F6B3B] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Choose from 7 Indian Languages"
                >
                  <Globe className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-[11px] font-bold">
                    {language === 'pa' ? 'ਪੰਜਾਬੀ' :
                     language === 'gu' ? 'ગુજરાતી' :
                     language === 'mr' ? 'मराठी' :
                     language === 'bn' ? 'বাংলা' :
                     language === 'ta' ? 'தமிழ்' : '+5'}
                  </span>
                </button>
              </div>
            </div>

            {/* Profile Dropdown / Login */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
                >
                  <img
                    src={user.avatar_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=100&auto=format&fit=crop&q=80'}
                    alt={user.full_name}
                    className="w-7 h-7 rounded-lg object-cover border border-emerald-500"
                  />
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-bold text-slate-900 leading-tight max-w-[110px] truncate">
                      {user.full_name}
                    </p>
                    <p className="text-[10px] text-slate-500 capitalize">
                      {role === 'farmer' ? (language === 'hi' ? 'किसान' : 'Farmer') :
                       role === 'owner' ? (language === 'hi' ? 'मालिक' : 'Owner') : 'Admin'}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in">
                    <div className="px-3 py-2 border-b border-slate-100 mb-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.full_name}</p>
                      <p className="text-[11px] text-emerald-700 font-semibold">{user.village}</p>
                    </div>

                    <Link
                      to="/farmer/bookings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 rounded-xl"
                    >
                      <CalendarCheck className="w-4 h-4 text-emerald-600" />
                      <span>{t('nav.myBookings')}</span>
                    </Link>

                    <Link
                      to="/farmer/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 rounded-xl"
                    >
                      <User className="w-4 h-4 text-emerald-600" />
                      <span>{t('nav.profile')}</span>
                    </Link>

                    {role === 'owner' && (
                      <Link
                        to="/owner/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-50 rounded-xl"
                      >
                        <Layers className="w-4 h-4 text-amber-600" />
                        <span>{language === 'hi' ? 'मालिक डैशबोर्ड' : 'Owner Dashboard'}</span>
                      </Link>
                    )}

                    {role === 'admin' && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-blue-900 hover:bg-blue-50 rounded-xl"
                      >
                        <ShieldAlert className="w-4 h-4 text-blue-600" />
                        <span>{language === 'hi' ? 'एडमिन पैनल' : 'Admin Panel'}</span>
                      </Link>
                    )}

                    <div className="border-t border-slate-100 my-1" />

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setShowOnboardingModal(true);
                      }}
                      className="w-full text-left flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
                    >
                      <Globe className="w-4 h-4 text-slate-500" />
                      <span>{language === 'hi' ? 'भाषा बदलें' : 'Change Language'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth/farmer"
                className="py-2 px-4 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black rounded-xl text-xs sm:text-sm shadow-sm transition-all"
              >
                {t('nav.login')}
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
