import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import {
  Tractor,
  CalendarCheck,
  Banknote,
  User,
  LayoutDashboard,
  Clock,
  Wallet,
  ShieldAlert
} from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { role } = useAuth();

  // If Owner role: Dashboard | Tractors | Requests | Earnings
  if (role === 'owner') {
    return (
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 py-1.5 px-3 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] select-none">
        <div className="grid grid-cols-4 max-w-md mx-auto">
          {/* 1. Dashboard */}
          <NavLink
            to="/owner/dashboard"
            end
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 transition-all ${
                isActive
                  ? 'text-amber-700 font-black scale-105'
                  : 'text-slate-500 hover:text-slate-900 font-semibold'
              }`
            }
          >
            <LayoutDashboard className="w-5 h-5 mb-1" />
            <span className="text-[10px] tracking-tight">{language === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}</span>
          </NavLink>

          {/* 2. My Fleet */}
          <NavLink
            to="/owner/dashboard"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 transition-all ${
                isActive
                  ? 'text-amber-700 font-black scale-105'
                  : 'text-slate-500 hover:text-slate-900 font-semibold'
              }`
            }
          >
            <Tractor className="w-5 h-5 mb-1" />
            <span className="text-[10px] tracking-tight">{language === 'hi' ? 'मेरे ट्रैक्टर' : 'Tractors'}</span>
          </NavLink>

          {/* 3. Requests */}
          <NavLink
            to="/owner/bookings"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 transition-all ${
                isActive
                  ? 'text-amber-700 font-black scale-105'
                  : 'text-slate-500 hover:text-slate-900 font-semibold'
              }`
            }
          >
            <Clock className="w-5 h-5 mb-1" />
            <span className="text-[10px] tracking-tight">{language === 'hi' ? 'अनुरोध' : 'Requests'}</span>
          </NavLink>

          {/* 4. Earnings */}
          <NavLink
            to="/owner/earnings"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 transition-all ${
                isActive
                  ? 'text-amber-700 font-black scale-105'
                  : 'text-slate-500 hover:text-slate-900 font-semibold'
              }`
            }
          >
            <Wallet className="w-5 h-5 mb-1" />
            <span className="text-[10px] tracking-tight">{language === 'hi' ? 'कमाई' : 'Earnings'}</span>
          </NavLink>
        </div>
      </div>
    );
  }

  // If Admin role: Overview | Fleet | Bookings | System
  if (role === 'admin') {
    return (
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 py-1.5 px-3 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] select-none">
        <div className="grid grid-cols-4 max-w-md mx-auto">
          <NavLink
            to="/admin/dashboard"
            className="flex flex-col items-center justify-center py-1 text-blue-700 font-black scale-105"
          >
            <ShieldAlert className="w-5 h-5 mb-1" />
            <span className="text-[10px] tracking-tight">Admin</span>
          </NavLink>
          <NavLink
            to="/tractors"
            className="flex flex-col items-center justify-center py-1 text-slate-500 hover:text-slate-900 font-semibold"
          >
            <Tractor className="w-5 h-5 mb-1" />
            <span className="text-[10px] tracking-tight">Fleet</span>
          </NavLink>
          <NavLink
            to="/farmer/bookings"
            className="flex flex-col items-center justify-center py-1 text-slate-500 hover:text-slate-900 font-semibold"
          >
            <CalendarCheck className="w-5 h-5 mb-1" />
            <span className="text-[10px] tracking-tight">Rides</span>
          </NavLink>
          <NavLink
            to="/farmer/profile"
            className="flex flex-col items-center justify-center py-1 text-slate-500 hover:text-slate-900 font-semibold"
          >
            <User className="w-5 h-5 mb-1" />
            <span className="text-[10px] tracking-tight">Profile</span>
          </NavLink>
        </div>
      </div>
    );
  }

  // Default: Farmer Role (Book | Bookings | Rates | Profile)
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 py-1.5 px-3 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] select-none">
      <div className="grid grid-cols-4 max-w-md mx-auto">
        {/* 1. Book */}
        <NavLink
          to="/tractors"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 transition-all ${
              isActive
                ? 'text-[#1F6B3B] font-black scale-105'
                : 'text-slate-500 hover:text-slate-900 font-semibold'
            }`
          }
        >
          <Tractor className="w-5 h-5 mb-1" />
          <span className="text-[10px] tracking-tight">{language === 'hi' ? 'बुक करें' : 'Book'}</span>
        </NavLink>

        {/* 2. My Bookings */}
        <NavLink
          to="/farmer/bookings"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 transition-all ${
              isActive
                ? 'text-[#1F6B3B] font-black scale-105'
                : 'text-slate-500 hover:text-slate-900 font-semibold'
            }`
          }
        >
          <CalendarCheck className="w-5 h-5 mb-1" />
          <span className="text-[10px] tracking-tight">{language === 'hi' ? 'मेरी राइड्स' : 'Bookings'}</span>
        </NavLink>

        {/* 3. Rates */}
        <NavLink
          to="/how-it-works"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 transition-all ${
              isActive
                ? 'text-[#1F6B3B] font-black scale-105'
                : 'text-slate-500 hover:text-slate-900 font-semibold'
            }`
          }
        >
          <Banknote className="w-5 h-5 mb-1" />
          <span className="text-[10px] tracking-tight">{language === 'hi' ? 'किराया दरें' : 'Rates'}</span>
        </NavLink>

        {/* 4. Profile */}
        <NavLink
          to="/farmer/profile"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 transition-all ${
              isActive
                ? 'text-[#1F6B3B] font-black scale-105'
                : 'text-slate-500 hover:text-slate-900 font-semibold'
            }`
          }
        >
          <User className="w-5 h-5 mb-1" />
          <span className="text-[10px] tracking-tight">{language === 'hi' ? 'प्रोफ़ाइल' : 'Profile'}</span>
        </NavLink>
      </div>
    </div>
  );
};
