import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { User, Phone, MapPin, Globe, CheckCircle2, ShieldCheck, Save, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export const FarmerProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { language, setLanguage, setShowOnboardingModal } = useLanguage();
  const { user, updateProfile } = useAuth();

  const [fullName, setFullName] = useState(user?.full_name || 'रमेश कुमार');
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210');
  const [village, setVillage] = useState(user?.village || 'रामपुर');
  const [district, setDistrict] = useState(user?.district || 'करनाल');
  const [state, setState] = useState(user?.state || 'हरियाणा');
  const [postalCode, setPostalCode] = useState(user?.postal_code || '132001');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      full_name: fullName,
      phone,
      village,
      district,
      state,
      postal_code: postalCode,
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);

    try {
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
    } catch {
      // Ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-8 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {t('nav.profile')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'hi'
              ? 'अपनी व्यक्तिगत जानकारी, गांव का स्थान और भाषा प्राथमिकताएं प्रबंधित करें।'
              : 'Manage your profile details, farm location, and persistent language settings.'}
          </p>
        </div>

        {savedSuccess && (
          <div className="p-4 bg-emerald-100 border border-emerald-300 rounded-2xl flex items-center gap-3 text-emerald-900 text-xs sm:text-sm animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span className="font-bold">
              {language === 'hi' ? 'आपकी प्रोफ़ाइल सफलतापूर्वक सहेज ली गई है!' : 'Profile updated successfully!'}
            </span>
          </div>
        )}

        {/* 1. Language Preference Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  {language === 'hi' ? 'भाषा चयन (Language Settings)' : 'Language Settings'}
                </h2>
                <p className="text-xs text-slate-500">
                  {language === 'hi' ? 'पूरे इंटरफ़ेस की भाषा तुरंत बदलें' : 'Switch the language of the entire platform'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowOnboardingModal(true)}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-900 underline"
            >
              {language === 'hi' ? 'कार्ड्स पॉपअप खोलें' : 'Open Cards Modal'}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
            {[
              { code: 'hi', native: 'हिन्दी', label: 'Hindi' },
              { code: 'en', native: 'English', label: 'English' },
              { code: 'pa', native: 'ਪੰਜਾਬੀ', label: 'Punjabi' },
              { code: 'gu', native: 'ગુજરાતી', label: 'Gujarati' },
              { code: 'mr', native: 'मराठी', label: 'Marathi' },
              { code: 'bn', native: 'বাংলা', label: 'Bengali' },
              { code: 'ta', native: 'தமிழ்', label: 'Tamil' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLanguage(item.code as any)}
                className={`p-3 rounded-2xl border-2 text-left transition-all ${
                  language === item.code
                    ? 'border-emerald-600 bg-emerald-50/70 shadow-xs ring-2 ring-emerald-500/20'
                    : 'border-slate-200 hover:border-emerald-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-base font-black text-slate-900">{item.native}</span>
                  {language === item.code && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <p className="text-[11px] text-slate-500 font-medium">{item.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Personal & Farm Information Form */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                {language === 'hi' ? 'किसान विवरण व खेत का पता' : 'Farmer & Field Information'}
              </h2>
              <p className="text-xs text-slate-500">
                {language === 'hi' ? 'यह जानकारी नजदीकी ट्रैक्टर खोजने में उपयोग की जाती है।' : 'Used to locate tractors nearest to your farm.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'पूरा नाम (Full Name)' : 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'मोबाइल नंबर (Phone)' : 'Mobile Phone'}
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'गांव (Village)' : 'Village'}
                </label>
                <input
                  type="text"
                  required
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'जिला (District)' : 'District'}
                </label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'राज्य (State)' : 'State'}
                </label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'पिन कोड (Postal Code)' : 'Postal Code'}
                </label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="py-3 px-6 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{t('common.save')}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
