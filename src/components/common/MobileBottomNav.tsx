import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { Home, Search, CalendarCheck, User } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/98 backdrop-blur-md border-t border-slate-200/90 py-2 px-3 shadow-[0_-4px_25px_rgba(0,0,0,0.08)]">
      <div className="grid grid-cols-4 max-w-md mx-auto">
        {/* 1. Home */}
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 transition-all ${
              isActive
                ? 'text-[#1F6B3B] font-extrabold scale-105'
                : 'text-slate-500 hover:text-slate-900 font-semibold'
            }`
          }
        >
          <Home className="w-5 h-5 mb-1" />
          <span className="text-[11px] tracking-tight">{t('nav.home')}</span>
        </NavLink>

        {/* 2. Find Tractor */}
        <NavLink
          to="/tractors"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 transition-all ${
              isActive
                ? 'text-[#1F6B3B] font-extrabold scale-105'
                : 'text-slate-500 hover:text-slate-900 font-semibold'
            }`
          }
        >
          <Search className="w-5 h-5 mb-1" />
          <span className="text-[11px] tracking-tight">{t('nav.findTractors')}</span>
        </NavLink>

        {/* 3. My Bookings */}
        <NavLink
          to="/farmer/bookings"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 transition-all ${
              isActive
                ? 'text-[#1F6B3B] font-extrabold scale-105'
                : 'text-slate-500 hover:text-slate-900 font-semibold'
            }`
          }
        >
          <CalendarCheck className="w-5 h-5 mb-1" />
          <span className="text-[11px] tracking-tight">{t('nav.myBookings')}</span>
        </NavLink>

        {/* 4. Profile */}
        <NavLink
          to="/farmer/profile"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 transition-all ${
              isActive
                ? 'text-[#1F6B3B] font-extrabold scale-105'
                : 'text-slate-500 hover:text-slate-900 font-semibold'
            }`
          }
        >
          <User className="w-5 h-5 mb-1" />
          <span className="text-[11px] tracking-tight">{t('nav.profile')}</span>
        </NavLink>
      </div>
    </div>
  );
};
