import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Tractor, UserCheck, Shield, Globe, RefreshCw } from 'lucide-react';
import { AgritracStore } from '@/lib/store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { UserRole } from '@/types/database';

export const RoleSwitcherBanner: React.FC = () => {
  const { user, role, switchRole } = useAuth();
  const { language, setLanguage, setShowOnboardingModal } = useLanguage();
  const navigate = useNavigate();

  const handleRoleSelect = (newRole: UserRole) => {
    switchRole(newRole);
    if (newRole === 'admin') {
      navigate('/admin/dashboard');
    } else if (newRole === 'owner') {
      navigate('/owner/dashboard');
    } else if (newRole === 'farmer') {
      navigate('/farmer/dashboard');
    }
  };

  const handleReset = () => {
    if (window.confirm('Reset local demo data to default test tractors and bookings?')) {
      AgritracStore.resetToDemo();
      window.location.reload();
    }
  };

  return (
    <div className="bg-slate-900 text-slate-100 text-xs px-3 py-1.5 border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Left: Current Active Persona & Demo status */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {isSupabaseConfigured ? 'Live Supabase' : 'Interactive Demo Mode'}
          </span>
          <span className="hidden sm:inline text-slate-400">
            Active: <strong className="text-white">{user?.full_name}</strong> ({role.toUpperCase()})
          </span>
        </div>

        {/* Right: Quick Role Switcher Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-slate-400 text-[11px] hidden md:inline">Quick Switch:</span>

          <button
            onClick={() => handleRoleSelect('farmer')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all flex items-center gap-1 text-[11px] cursor-pointer ${
              role === 'farmer'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <UserCheck className="w-3 h-3" />
            <span>Farmer (किसान)</span>
          </button>

          <button
            onClick={() => handleRoleSelect('owner')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all flex items-center gap-1 text-[11px] cursor-pointer ${
              role === 'owner'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Tractor className="w-3 h-3" />
            <span>Owner (मालिक)</span>
          </button>

          <button
            onClick={() => handleRoleSelect('admin')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all flex items-center gap-1 text-[11px] cursor-pointer ${
              role === 'admin'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Shield className="w-3 h-3" />
            <span>Admin</span>
          </button>

          <div className="h-3 w-px bg-slate-700 mx-1 hidden sm:block" />

          {/* Language trigger modal */}
          <button
            onClick={() => setShowOnboardingModal(true)}
            title="Open Language Selection Screen"
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md flex items-center gap-1 text-[11px] cursor-pointer"
          >
            <Globe className="w-3 h-3 text-emerald-400" />
            <span>{language === 'hi' ? 'हिन्दी' : 'EN'} (Card Popup)</span>
          </button>

          {/* Quick toggle language */}
          <button
            onClick={() => setLanguage(language === 'hi' ? 'en' : 'hi')}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-md font-bold text-[11px] cursor-pointer"
            title="Switch Language immediately"
          >
            {language === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}
          </button>

          {/* Reset Demo button */}
          <button
            onClick={handleReset}
            title="Reset Mock Database"
            className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-md cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
