import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Tractor, UserCheck, Shield, RefreshCw, Sparkles, ChevronUp, ChevronDown, X } from 'lucide-react';
import { AgritracStore } from '@/lib/store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { UserRole } from '@/types/database';

export const RoleSwitcherBanner: React.FC = () => {
  const { user, role, switchRole } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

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
    if (window.confirm(language === 'hi'
      ? 'क्या आप स्थानीय डेमो डेटा को रीसेट करना चाहते हैं?'
      : 'Reset local demo data to default test tractors and bookings?'
    )) {
      AgritracStore.resetToDemo();
      window.location.reload();
    }
  };

  return (
    <div className="fixed bottom-20 lg:bottom-5 right-4 sm:right-6 z-50 print:hidden select-none">
      {/* Expanded Floating Control Card */}
      {isOpen && (
        <div className="mb-2 w-80 bg-slate-900/95 backdrop-blur-md text-white rounded-3xl p-4 shadow-2xl border border-slate-700/80 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
              <span className="text-xs font-black tracking-wide uppercase text-emerald-400">
                {language === 'hi' ? 'डेमो रोल स्विचर' : 'Demo Role Switcher'}
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Active persona status */}
          <div className="py-2.5 px-3 bg-slate-800/80 rounded-2xl my-2.5 text-xs border border-slate-700/60">
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
              {language === 'hi' ? 'सक्रिय उपयोगकर्ता (Active Persona)' : 'Active Persona'}
            </div>
            <div className="font-extrabold text-white text-xs truncate mt-0.5">
              {user?.full_name || 'AgriTrac User'}
            </div>
            <div className="text-[11px] text-emerald-400 font-mono mt-0.5">
              Role: <strong className="uppercase">{role}</strong> • {isSupabaseConfigured ? 'Supabase' : 'Local Demo'}
            </div>
          </div>

          {/* Role selector buttons */}
          <div className="space-y-1.5 pt-1">
            <button
              onClick={() => handleRoleSelect('farmer')}
              className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-between transition-all cursor-pointer ${
                role === 'farmer'
                  ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-400/40'
                  : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-300" />
                <span>{language === 'hi' ? 'किसान (Farmer)' : 'Farmer View'}</span>
              </div>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-black/20">/farmer</span>
            </button>

            <button
              onClick={() => handleRoleSelect('owner')}
              className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-between transition-all cursor-pointer ${
                role === 'owner'
                  ? 'bg-amber-600 text-white shadow-md ring-2 ring-amber-400/40'
                  : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Tractor className="w-4 h-4 text-amber-300" />
                <span>{language === 'hi' ? 'ट्रैक्टर मालिक (Owner)' : 'Owner View'}</span>
              </div>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-black/20">/owner</span>
            </button>

            <button
              onClick={() => handleRoleSelect('admin')}
              className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-between transition-all cursor-pointer ${
                role === 'admin'
                  ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-400/40'
                  : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-300" />
                <span>{language === 'hi' ? 'एडमिन (Admin)' : 'Admin View'}</span>
              </div>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-black/20">/admin</span>
            </button>
          </div>

          {/* Reset Demo button */}
          <div className="pt-3 mt-2 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={handleReset}
              className="text-[11px] text-slate-400 hover:text-amber-300 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Reset Mock Database"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'डेमो डेटा रीसेट करें' : 'Reset Demo Data'}</span>
            </button>
            <span className="text-[10px] text-slate-500">v2.4</span>
          </div>
        </div>
      )}

      {/* Floating Pill Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-slate-950/90 hover:bg-black text-white shadow-xl hover:shadow-2xl border border-slate-700/80 backdrop-blur-md transition-all duration-200 cursor-pointer group hover:scale-105"
        title="Toggle Demo Role Switcher"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
        </span>

        <Sparkles className="w-3.5 h-3.5 text-[#F4C542]" />

        <span className="text-xs font-bold tracking-tight">
          Demo: <strong className="text-emerald-300 capitalize">{role}</strong>
        </span>

        {isOpen ? (
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-white" />
        ) : (
          <ChevronUp className="w-3.5 h-3.5 text-slate-400 group-hover:text-white" />
        )}
      </button>
    </div>
  );
};
