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
  Globe,
  PlusCircle,
  Clock,
  Sparkles,
  Menu,
  X,
  CreditCard,
  FileSpreadsheet,
  CheckCircle2,
  Check,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { t } = useTranslation();
  const { user, role, logout, switchRole } = useAuth();
  const { language, setLanguage, setShowOnboardingModal } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleRoleSwitch = (newRole: 'farmer' | 'owner' | 'admin') => {
    switchRole(newRole);
    setProfileOpen(false);
    setMobileMenuOpen(false);
    if (newRole === 'admin') {
      navigate('/admin/dashboard');
    } else if (newRole === 'owner') {
      navigate('/owner/dashboard');
    } else if (newRole === 'farmer') {
      navigate('/farmer/dashboard');
    }
  };

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  const toggleLanguage = () => {
    setLanguage(language === 'hi' ? 'en' : 'hi');
  };

  // Determine section heading for Tier 2 contextual sub-header
  const isOwnerRoute = location.pathname.startsWith('/owner') || role === 'owner';
  const isAdminRoute = location.pathname.startsWith('/admin') || role === 'admin';

  return (
    <header className="sticky top-0 z-40 shadow-sm font-sans">
      {/* ============================================================ */}
      {/* TIER 1: PRIMARY GLOBAL NAVBAR (Dark Forest Green #143D24) */}
      {/* ============================================================ */}
      <div className="bg-[#143D24] text-white border-b border-[#0d2a18]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Left: Brand Logo + Primary Mode Tabs */}
            <div className="flex items-center gap-6 lg:gap-8">
              {/* Brand Logo */}
              <Link to="/" className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-[#F4C542] flex items-center justify-center text-slate-950 shadow-md group-hover:scale-105 transition-transform">
                  <Tractor className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl sm:text-2xl font-black text-white tracking-tight">AgriTrac</span>
                    <span className="inline-block text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-800 text-emerald-200 border border-emerald-700">
                      {language === 'hi' ? 'किसान मंच' : 'Agri Portal'}
                    </span>
                  </div>
                  <span className="hidden sm:block text-[10px] text-emerald-200/80 font-medium">
                    {language === 'hi' ? 'हर किसान के लिए, ट्रैक्टर आसान' : 'Tractor Rental Platform'}
                  </span>
                </div>
              </Link>

              {/* Mode Tabs (Desktop) */}
              <nav className="hidden md:flex items-center gap-1">
                <Link
                  to="/tractors"
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    location.pathname === '/tractors'
                      ? 'bg-emerald-800/90 text-white shadow-xs'
                      : 'text-emerald-100 hover:text-white hover:bg-emerald-800/50'
                  }`}
                >
                  {language === 'hi' ? 'ट्रैक्टर बुक करें' : 'Book a tractor'}
                </Link>

                <Link
                  to="/how-it-works"
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    location.pathname === '/how-it-works'
                      ? 'bg-emerald-800/90 text-white shadow-xs'
                      : 'text-emerald-100 hover:text-white hover:bg-emerald-800/50'
                  }`}
                >
                  {language === 'hi' ? 'कैसे काम करता है' : 'How it works'}
                </Link>

                <Link
                  to="/contact"
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    location.pathname === '/contact'
                      ? 'bg-emerald-800/90 text-white shadow-xs'
                      : 'text-emerald-100 hover:text-white hover:bg-emerald-800/50'
                  }`}
                >
                  {language === 'hi' ? 'किसान सहायता' : 'Farmer Aid / Support'}
                </Link>
              </nav>
            </div>

            {/* Right: Consolidated Language Pill, Helpline, Profile */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Toll-free phone link */}
              <a
                href="tel:18008892474"
                className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-900/80 text-emerald-200 border border-emerald-800 text-xs font-bold hover:bg-emerald-800 transition-colors"
                title="Toll-free Farmer Helpline"
              >
                <Phone className="w-3.5 h-3.5 text-[#F4C542]" />
                <span>1800-889-AGRI</span>
              </a>

              {/* Consolidated Language Toggle Pill: EN / हिंदी */}
              <div className="inline-flex items-center rounded-xl bg-emerald-950/80 p-0.5 border border-emerald-800/90 shadow-xs">
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="px-2.5 py-1 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer hover:bg-emerald-800/80 text-white"
                  title={language === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}
                >
                  <Globe className="w-3.5 h-3.5 text-[#F4C542]" />
                  <span>{language === 'hi' ? 'EN / हिंदी' : 'हिंदी / EN'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowOnboardingModal(true)}
                  className="px-1.5 py-1 text-[11px] font-bold text-emerald-300 hover:text-white hover:bg-emerald-800/60 rounded-md transition-colors"
                  title="7 Indian Languages"
                >
                  +5
                </button>
              </div>

              {/* User Profile Pill or Login Button */}
              {user ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 py-1 px-2 sm:px-3 bg-emerald-900/90 hover:bg-emerald-800/90 border border-emerald-700/80 rounded-2xl transition-all cursor-pointer shadow-xs"
                  >
                    <img
                      src={user.avatar_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=100&auto=format&fit=crop&q=80'}
                      alt={user.full_name}
                      className="w-7 h-7 rounded-xl object-cover border border-[#F4C542]"
                    />
                    <div className="hidden sm:block text-left">
                      <p className="text-xs font-black text-white leading-tight max-w-[110px] truncate">
                        {user.full_name}
                      </p>
                      <p className="text-[10px] text-emerald-300 capitalize font-medium">
                        {role === 'farmer' ? (language === 'hi' ? 'किसान' : 'Farmer') :
                         role === 'owner' ? (language === 'hi' ? 'मालिक' : 'Owner') : 'Admin'}
                      </p>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-emerald-300" />
                  </button>

                  {/* Backdrop to close dropdown on click outside */}
                  {profileOpen && (
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setProfileOpen(false)}
                    />
                  )}

                  {/* Profile Dropdown */}
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-72 bg-white rounded-3xl shadow-2xl border border-slate-200/90 p-2.5 z-50 text-slate-800 animate-in fade-in slide-in-from-top-2 duration-150">
                      {/* Active User Header */}
                      <div className="px-3 py-2.5 bg-slate-50 rounded-2xl border border-slate-100 mb-2">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-black text-slate-900 truncate">{user.full_name}</p>
                          <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            role === 'admin'
                              ? 'bg-blue-100 text-blue-800'
                              : role === 'owner'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-100 text-emerald-900'
                          }`}>
                            {role === 'farmer' ? (language === 'hi' ? 'किसान' : 'Farmer') :
                             role === 'owner' ? (language === 'hi' ? 'मालिक' : 'Owner') : 'Admin'}
                          </span>
                        </div>
                        <p className="text-[11px] text-emerald-700 font-bold">{user.village || (language === 'hi' ? 'रामपुर' : 'Rampur')}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{user.phone}</p>
                      </div>

                      {/* Working Role Switcher Section */}
                      <div className="mb-2">
                        <div className="px-2.5 py-1 flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            {language === 'hi' ? 'रोल / डैशबोर्ड बदलें' : 'Switch Role / Dashboard'}
                          </span>
                        </div>

                        <div className="space-y-1 mt-1">
                          {/* 1. Farmer (User) */}
                          <button
                            type="button"
                            onClick={() => handleRoleSwitch('farmer')}
                            className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                              role === 'farmer'
                                ? 'bg-emerald-50 text-emerald-950 font-black border border-emerald-200/90 shadow-2xs'
                                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-bold'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-base">👨‍🌾</span>
                              <div>
                                <span>{language === 'hi' ? 'किसान (Farmer)' : 'Farmer (User)'}</span>
                                <span className="block text-[10px] font-normal text-slate-500">/farmer/dashboard</span>
                              </div>
                            </div>
                            {role === 'farmer' && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                                <Check className="w-3 h-3 text-emerald-700" />
                                <span>{language === 'hi' ? 'सक्रिय' : 'Active'}</span>
                              </span>
                            )}
                          </button>

                          {/* 2. Tractor Owner */}
                          <button
                            type="button"
                            onClick={() => handleRoleSwitch('owner')}
                            className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                              role === 'owner'
                                ? 'bg-amber-50 text-amber-950 font-black border border-amber-200/90 shadow-2xs'
                                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-bold'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-base">🚜</span>
                              <div>
                                <span>{language === 'hi' ? 'ट्रैक्टर मालिक (Owner)' : 'Tractor Owner'}</span>
                                <span className="block text-[10px] font-normal text-slate-500">/owner/dashboard</span>
                              </div>
                            </div>
                            {role === 'owner' && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-900 bg-amber-200/70 px-2 py-0.5 rounded-full">
                                <Check className="w-3 h-3 text-amber-800" />
                                <span>{language === 'hi' ? 'सक्रिय' : 'Active'}</span>
                              </span>
                            )}
                          </button>

                          {/* 3. Admin */}
                          <button
                            type="button"
                            onClick={() => handleRoleSwitch('admin')}
                            className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                              role === 'admin'
                                ? 'bg-blue-50 text-blue-950 font-black border border-blue-200/90 shadow-2xs'
                                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-bold'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-base">🛡️</span>
                              <div>
                                <span>{language === 'hi' ? 'प्लेटफ़ॉर्म एडमिन (Admin)' : 'Admin'}</span>
                                <span className="block text-[10px] font-normal text-slate-500">/admin/dashboard</span>
                              </div>
                            </div>
                            {role === 'admin' && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-blue-900 bg-blue-100 px-2 py-0.5 rounded-full">
                                <Check className="w-3 h-3 text-blue-700" />
                                <span>{language === 'hi' ? 'सक्रिय' : 'Active'}</span>
                              </span>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 my-1.5" />

                      {/* Navigation Links inside Dropdown */}
                      <Link
                        to="/farmer/bookings"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 rounded-xl transition-colors"
                      >
                        <CalendarCheck className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'hi' ? 'मेरी राइड्स व बुकिंग्स' : 'My rides and bookings'}</span>
                      </Link>

                      <Link
                        to="/farmer/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 rounded-xl transition-colors"
                      >
                        <User className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'hi' ? 'प्रोफ़ाइल व सेटिंग्स' : 'Profile & Settings'}</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          setShowOnboardingModal(true);
                        }}
                        className="w-full text-left flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <Globe className="w-4 h-4 text-slate-500" />
                        <span>{language === 'hi' ? 'भाषा बदलें (7 भाषाएं)' : 'Change Language (7 Languages)'}</span>
                      </button>

                      <div className="border-t border-slate-100 my-1" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{language === 'hi' ? 'लॉग आउट' : 'Log out'}</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/auth/farmer"
                    className="py-1.5 px-3 bg-[#F4C542] hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-xs transition-all"
                  >
                    {language === 'hi' ? 'लॉग इन' : 'Log in'}
                  </Link>
                  <Link
                    to="/auth/farmer?signup=true"
                    className="hidden sm:inline-block py-1.5 px-3 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs border border-emerald-600 transition-all"
                  >
                    {language === 'hi' ? 'साइन अप' : 'Sign up'}
                  </Link>
                </div>
              )}

              {/* Mobile Drawer Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors"
                title="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* TIER 2: CONTEXTUAL WHITE SUB-HEADER (Uber-Style Quick Bar) */}
      {/* ============================================================ */}
      <div className="bg-white border-b border-slate-200/90 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 sm:py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          {/* Left: Bold Section Title Matching Active Role */}
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full inline-block ${
                isAdminRoute
                  ? 'bg-blue-600'
                  : isOwnerRoute
                  ? 'bg-amber-500'
                  : 'bg-emerald-600 animate-pulse'
              }`}
            />
            <h2 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight uppercase">
              {isAdminRoute
                ? (language === 'hi' ? 'प्लेटफ़ॉर्म एडमिन कंट्रोल' : 'Platform Control')
                : isOwnerRoute
                ? (language === 'hi' ? 'मालिक फ्लीट पोर्टल (Fleet Portal)' : 'Owner Fleet Portal')
                : (language === 'hi' ? 'ट्रैक्टर बुकिंग सेवा' : 'Tractor Booking')}
            </h2>
            <span className="text-[10px] font-semibold text-slate-400 hidden lg:inline">
              {isOwnerRoute ? '• Fleet Hub' : isAdminRoute ? '• System' : '• Rural Network'}
            </span>
          </div>

          {/* Right: Quick Contextual Links (Uber-Style) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:pb-0 scrollbar-none text-xs">
            {isAdminRoute ? (
              <>
                <Link
                  to="/admin/dashboard"
                  className="px-2.5 py-1 font-bold text-slate-700 hover:text-blue-700 hover:bg-slate-100 rounded-lg whitespace-nowrap transition-colors"
                >
                  {language === 'hi' ? 'डैशबोर्ड अवलोकन' : 'Overview'}
                </Link>
                <Link
                  to="/admin/dashboard"
                  className="px-2.5 py-1 font-bold text-slate-700 hover:text-blue-700 hover:bg-slate-100 rounded-lg whitespace-nowrap transition-colors"
                >
                  {language === 'hi' ? 'ट्रैक्टर अनुमोदन' : 'Fleet Moderation'}
                </Link>
                <Link
                  to="/admin/dashboard"
                  className="px-2.5 py-1 font-bold text-slate-700 hover:text-blue-700 hover:bg-slate-100 rounded-lg whitespace-nowrap transition-colors"
                >
                  {language === 'hi' ? 'सभी राइड्स' : 'Rides & Bookings'}
                </Link>
                <Link
                  to="/admin/dashboard"
                  className="px-2.5 py-1 font-bold text-slate-700 hover:text-blue-700 hover:bg-slate-100 rounded-lg whitespace-nowrap transition-colors"
                >
                  {language === 'hi' ? 'उपयोगकर्ता' : 'User Directory'}
                </Link>
              </>
            ) : isOwnerRoute ? (
              <>
                <Link
                  to="/owner/dashboard"
                  className="px-2.5 py-1 font-bold text-slate-700 hover:text-amber-800 hover:bg-amber-50 rounded-lg whitespace-nowrap transition-colors"
                >
                  {language === 'hi' ? 'मेरे ट्रैक्टर' : 'My Fleet'}
                </Link>
                <Link
                  to="/owner/bookings"
                  className="px-2.5 py-1 font-bold text-slate-700 hover:text-amber-800 hover:bg-amber-50 rounded-lg whitespace-nowrap transition-colors flex items-center gap-1"
                >
                  <span>{language === 'hi' ? 'अनुरोध प्रबंधन' : 'Incoming Requests'}</span>
                </Link>
                <Link
                  to="/owner/earnings"
                  className="px-2.5 py-1 font-bold text-slate-700 hover:text-amber-800 hover:bg-amber-50 rounded-lg whitespace-nowrap transition-colors flex items-center gap-1"
                >
                  <CreditCard className="w-3.5 h-3.5 text-amber-600" />
                  <span>{language === 'hi' ? 'कमाई' : 'Earnings'}</span>
                </Link>
                <Link
                  to="/owner/tractors/new"
                  className="px-3 py-1 font-black bg-[#1F6B3B] hover:bg-[#12452A] text-white rounded-lg whitespace-nowrap transition-all shadow-xs flex items-center gap-1"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-[#F4C542]" />
                  <span>{language === 'hi' ? '+ नया ट्रैक्टर जोड़ें' : '+ Add Tractor'}</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/tractors"
                  className="px-2.5 py-1 font-bold text-[#1F6B3B] bg-emerald-50 hover:bg-emerald-100 rounded-lg whitespace-nowrap transition-colors"
                >
                  {language === 'hi' ? 'तुरंत बुक करें' : 'Book Now'}
                </Link>
                <Link
                  to="/tractors?mode=schedule"
                  className="px-2.5 py-1 font-bold text-slate-700 hover:text-[#1F6B3B] hover:bg-slate-100 rounded-lg whitespace-nowrap transition-colors flex items-center gap-1"
                >
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{language === 'hi' ? 'शेड्यूल करें' : 'Schedule Later'}</span>
                </Link>
                <Link
                  to="/how-it-works"
                  className="px-2.5 py-1 font-bold text-slate-700 hover:text-[#1F6B3B] hover:bg-slate-100 rounded-lg whitespace-nowrap transition-colors"
                >
                  {language === 'hi' ? 'दरें देखें' : 'Check Rates'}
                </Link>
                <Link
                  to="/farmer/bookings"
                  className="px-2.5 py-1 font-bold text-slate-700 hover:text-[#1F6B3B] hover:bg-slate-100 rounded-lg whitespace-nowrap transition-colors flex items-center gap-1"
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{language === 'hi' ? 'मेरी राइड्स' : 'My Bookings'}</span>
                </Link>
                <a
                  href="tel:18008892474"
                  className="px-2.5 py-1 font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-100/60 rounded-lg whitespace-nowrap transition-colors flex items-center gap-1"
                >
                  <Phone className="w-3 h-3 text-[#1F6B3B]" />
                  <span>1800-889-AGRI</span>
                </a>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* MOBILE DRAWER (When hamburger clicked on mobile screens) */}
      {/* ============================================================ */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3 animate-in slide-in-from-top-2 text-slate-800 shadow-xl">
          <div className="pb-2 border-b border-slate-100">
            <Link
              to="/tractors"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full p-3 rounded-2xl bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-2 text-center shadow-xs"
            >
              <Tractor className="w-5 h-5 text-[#F4C542]" />
              <span>{language === 'hi' ? 'ट्रैक्टर बुक करें' : 'Book a tractor'}</span>
            </Link>
          </div>

          {/* Quick Role Switcher (Mobile Drawer) */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400">
              <span>{language === 'hi' ? 'रोल / डैशबोर्ड बदलें' : 'Switch Role / Dashboard'}</span>
              <span className="font-mono text-emerald-700 font-bold uppercase">{role}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => handleRoleSwitch('farmer')}
                className={`py-2 px-1.5 rounded-xl font-black text-[11px] text-center transition-all cursor-pointer ${
                  role === 'farmer'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                👨‍🌾 {language === 'hi' ? 'किसान' : 'Farmer'}
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('owner')}
                className={`py-2 px-1.5 rounded-xl font-black text-[11px] text-center transition-all cursor-pointer ${
                  role === 'owner'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                🚜 {language === 'hi' ? 'मालिक' : 'Owner'}
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('admin')}
                className={`py-2 px-1.5 rounded-xl font-black text-[11px] text-center transition-all cursor-pointer ${
                  role === 'admin'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                🛡️ {language === 'hi' ? 'एडमिन' : 'Admin'}
              </button>
            </div>
          </div>

          <div className="space-y-1 text-xs font-bold text-slate-700">
            <Link
              to="/how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 hover:bg-slate-50 rounded-xl"
            >
              {language === 'hi' ? 'कैसे काम करता है' : 'How it works'}
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 hover:bg-slate-50 rounded-xl"
            >
              {language === 'hi' ? 'किसान सहायता' : 'Farmer Aid / Support'}
            </Link>
            <Link
              to="/farmer/bookings"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 hover:bg-slate-50 rounded-xl"
            >
              {language === 'hi' ? 'मेरी राइड्स व बुकिंग्स' : 'My rides and bookings'}
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 hover:bg-slate-50 rounded-xl"
            >
              {language === 'hi' ? 'हमारे बारे में' : 'About Us'}
            </Link>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-500">
              {language === 'hi' ? 'हेल्पलाइन:' : 'Helpline:'}
            </span>
            <a href="tel:18008892474" className="font-black text-[#1F6B3B] flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              1800-889-AGRI
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
