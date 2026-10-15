import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { CheckCircle2, Globe, Sparkles, X } from 'lucide-react';
import { LanguageCode } from '@/types/database';

export const LanguageSelectorModal: React.FC = () => {
  const { showOnboardingModal, setShowOnboardingModal, completeLanguageOnboarding, language } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>(language || 'hi');

  if (!showOnboardingModal) return null;

  const handleSelect = (lang: LanguageCode) => {
    setSelectedLanguage(lang);
    completeLanguageOnboarding(lang);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-emerald-100 text-center relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={() => setShowOnboardingModal(false)}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Decorative background element */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-emerald-100 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-amber-100 rounded-full blur-2xl pointer-events-none" />

        {/* Brand header */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-700 text-white shadow-lg mb-4">
          <Globe className="w-8 h-8" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          अपनी भाषा चुनें / Choose Language
        </h2>
        <p className="text-slate-600 text-xs sm:text-sm mb-6 max-w-md mx-auto">
          AgriTrac में आपका स्वागत है। 7 भारतीय भाषाओं में से अपनी पसंदीदा भाषा का चयन करें।
        </p>

        {/* The Two Mandatory Primary Language Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {/* Card 1 — हिन्दी */}
          <div
            onClick={() => setSelectedLanguage('hi')}
            className={`cursor-pointer rounded-2xl p-4 sm:p-5 border-2 text-left transition-all duration-200 relative ${
              selectedLanguage === 'hi'
                ? 'border-emerald-600 bg-emerald-50/70 shadow-md ring-2 ring-emerald-600/20'
                : 'border-slate-200 hover:border-emerald-300 bg-white hover:bg-slate-50'
            }`}
          >
            {selectedLanguage === 'hi' && (
              <CheckCircle2 className="absolute top-4 right-4 w-5 h-5 text-emerald-600 fill-emerald-100" />
            )}
            <div className="text-2xl font-black text-emerald-800 mb-1">
              हिन्दी
            </div>
            <div className="text-sm font-bold text-slate-900 mb-0.5">
              हिंदी में जारी रखें
            </div>
            <div className="text-xs text-slate-600 mb-3 leading-relaxed">
              अपनी भाषा में AgriTrac इस्तेमाल करें.
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelect('hi');
              }}
              className="w-full py-2.5 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs sm:text-sm transition-colors shadow-sm flex items-center justify-center gap-1.5"
            >
              <span>हिंदी चुनें</span>
              {selectedLanguage === 'hi' && <Sparkles className="w-4 h-4 text-amber-300" />}
            </button>
          </div>

          {/* Card 2 — English */}
          <div
            onClick={() => setSelectedLanguage('en')}
            className={`cursor-pointer rounded-2xl p-4 sm:p-5 border-2 text-left transition-all duration-200 relative ${
              selectedLanguage === 'en'
                ? 'border-emerald-600 bg-emerald-50/70 shadow-md ring-2 ring-emerald-600/20'
                : 'border-slate-200 hover:border-emerald-300 bg-white hover:bg-slate-50'
            }`}
          >
            {selectedLanguage === 'en' && (
              <CheckCircle2 className="absolute top-4 right-4 w-5 h-5 text-emerald-600 fill-emerald-100" />
            )}
            <div className="text-2xl font-black text-emerald-800 mb-1">
              English
            </div>
            <div className="text-sm font-bold text-slate-900 mb-0.5">
              Continue in English
            </div>
            <div className="text-xs text-slate-600 mb-3 leading-relaxed">
              Use AgriTrac in English.
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelect('en');
              }}
              className="w-full py-2.5 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs sm:text-sm transition-colors shadow-sm flex items-center justify-center gap-1.5"
            >
              <span>Choose English</span>
              {selectedLanguage === 'en' && <Sparkles className="w-4 h-4 text-amber-300" />}
            </button>
          </div>
        </div>

        {/* More Indian Languages */}
        <div className="pt-2 pb-4 text-left border-t border-slate-100">
          <span className="block text-xs font-bold text-slate-700 mb-2">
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
                onClick={() => handleSelect(lang.code as LanguageCode)}
                className={`py-2 px-3 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                  selectedLanguage === lang.code
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-black shadow-xs ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-xs font-black">{lang.name}</div>
                  <div className="text-[10px] text-slate-400 font-medium">{lang.label}</div>
                </div>
                {selectedLanguage === lang.code && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-slate-400 font-medium">
          💡 आप अपनी प्रोफ़ाइल सेटिंग्स से कभी भी भाषा बदल सकते हैं। (Changeable anytime in Settings)
        </p>
      </div>
    </div>
  );
};
