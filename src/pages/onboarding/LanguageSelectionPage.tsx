import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { LanguageCode } from '@/types/database';
import { Globe, CheckCircle2, Sparkles, Tractor, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

export const LanguageSelectionPage: React.FC = () => {
  const { completeLanguageOnboarding, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedLang, setSelectedLang] = useState<LanguageCode>(language || 'hi');

  const handleConfirm = (langToUse: LanguageCode) => {
    setSelectedLang(langToUse);
    completeLanguageOnboarding(langToUse);

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // Ignore
    }

    // Direct user to Farmer Dashboard
    setTimeout(() => {
      navigate('/farmer/dashboard');
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl w-full bg-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-emerald-100 text-center relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-100/50 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-100/50 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Icon */}
        <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-[#1F6B3B] text-white shadow-xl mb-6">
          <Tractor className="w-10 h-10 text-[#F4C542]" />
          <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center text-slate-950 shadow">
            <Globe className="w-4 h-4" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mb-2">
          अपनी भाषा चुनें / Choose Your Language
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-lg mx-auto mb-8">
          {user ? `राम राम ${user.full_name}! ` : ''}
          AgriTrac का उपयोग करने के लिए अपनी पसंदीदा भाषा का चयन करें।
        </p>

        {/* The Two Mandatory Language Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8 text-left">
          {/* Card 1 — हिन्दी */}
          <div
            onClick={() => setSelectedLang('hi')}
            className={`cursor-pointer rounded-3xl p-6 border-2 transition-all duration-300 relative ${
              selectedLang === 'hi'
                ? 'border-[#1F6B3B] bg-emerald-50/80 shadow-lg ring-4 ring-emerald-500/10 scale-[1.02]'
                : 'border-slate-200 hover:border-emerald-300 bg-white hover:bg-slate-50'
            }`}
          >
            {selectedLang === 'hi' && (
              <CheckCircle2 className="absolute top-5 right-5 w-7 h-7 text-[#1F6B3B] fill-emerald-100" />
            )}

            <div className="text-3xl font-black text-[#12452A] mb-2 font-['Noto_Sans_Devanagari']">
              हिन्दी
            </div>

            <div className="text-lg font-bold text-slate-900 mb-1">
              हिंदी में जारी रखें
            </div>

            <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
              अपनी भाषा में AgriTrac इस्तेमाल करें.
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleConfirm('hi');
              }}
              className="w-full py-3.5 px-4 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-extrabold rounded-2xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span>हिंदी चुनें</span>
              <Sparkles className="w-4 h-4 text-[#F4C542]" />
            </button>
          </div>

          {/* Card 2 — English */}
          <div
            onClick={() => setSelectedLang('en')}
            className={`cursor-pointer rounded-3xl p-6 border-2 transition-all duration-300 relative ${
              selectedLang === 'en'
                ? 'border-[#1F6B3B] bg-emerald-50/80 shadow-lg ring-4 ring-emerald-500/10 scale-[1.02]'
                : 'border-slate-200 hover:border-emerald-300 bg-white hover:bg-slate-50'
            }`}
          >
            {selectedLang === 'en' && (
              <CheckCircle2 className="absolute top-5 right-5 w-7 h-7 text-[#1F6B3B] fill-emerald-100" />
            )}

            <div className="text-3xl font-black text-[#12452A] mb-2">
              English
            </div>

            <div className="text-lg font-bold text-slate-900 mb-1">
              Continue in English
            </div>

            <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
              Use AgriTrac in English.
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleConfirm('en');
              }}
              className="w-full py-3.5 px-4 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-extrabold rounded-2xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span>Choose English</span>
              <Sparkles className="w-4 h-4 text-[#F4C542]" />
            </button>
          </div>
        </div>

        {/* More Indian Languages */}
        <div className="mb-6 text-left bg-slate-50 p-4 rounded-3xl border border-slate-200">
          <span className="block text-xs font-bold text-slate-700 mb-2.5">
            अन्य भारतीय भाषाएं / More Indian Languages:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { code: 'pa', name: 'ਪੰਜਾਬੀ', label: 'Punjabi' },
              { code: 'gu', name: 'ગુજરાતી', label: 'Gujarati' },
              { code: 'mr', name: 'मराठी', label: 'Marathi' },
              { code: 'bn', name: 'বাংলা', label: 'Bengali' },
              { code: 'ta', name: 'தமிழ்', label: 'Tamil' },
            ].map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleConfirm(lang.code as LanguageCode)}
                className="py-2.5 px-3 rounded-2xl border border-slate-200 bg-white hover:border-emerald-500 hover:bg-emerald-50/50 text-left transition-all flex items-center justify-between shadow-2xs"
              >
                <div>
                  <div className="text-xs font-black text-slate-900">{lang.name}</div>
                  <div className="text-[10px] text-slate-500 font-medium">{lang.label}</div>
                </div>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </button>
            ))}
          </div>
        </div>

        {/* Reassurance banner */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex items-center justify-center gap-2 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            आप अपनी प्रोफ़ाइल सेटिंग्स से कभी भी भाषा बदल सकते हैं। (Changeable anytime in Profile & Settings)
          </span>
        </div>
      </div>
    </div>
  );
};
