import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Tractor, Phone, User, MapPin, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

export const FarmerAuth: React.FC = () => {
  const { t } = useTranslation();
  const { language, setShowOnboardingModal } = useLanguage();
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [fullName, setFullName] = useState('');
  const [village, setVillage] = useState('रामपुर (Rampur)');
  const [district, setDistrict] = useState('करनाल (Karnal)');
  const [state, setState] = useState('हरियाणा (Haryana)');
  const [pincode, setPincode] = useState('132001');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login('farmer', phone);
    navigate('/farmer/dashboard');
  };

  const handleFirstTimeDemoLogin = () => {
    login('farmer', phone, true); // trigger onboarding cards!
    navigate('/onboarding/language');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register('farmer', {
      full_name: fullName || 'नया किसान (New Farmer)',
      phone,
      village,
      district,
      state,
      postal_code: pincode,
    });
    // Immediately redirect to Language Selection
    navigate('/onboarding/language');
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
        {/* Brand header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-[#1F6B3B] text-white shadow-md">
            <Tractor className="w-8 h-8 text-[#F4C542]" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {language === 'hi' ? 'किसान पोर्टल में प्रवेश' : 'Farmer Portal Login & Register'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            {language === 'hi' ? 'सीधे ट्रैक्टर किराए पर लेने के लिए अपना खाता चुनें' : 'Access nearby tractors and manage your bookings'}
          </p>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'hi' ? 'लॉग इन (Login)' : 'Login'}
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'hi' ? 'नया रजिस्ट्रेशन' : 'Register'}
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'hi' ? 'मोबाइल नंबर (Phone Number)' : 'Mobile Phone Number'}
              </label>
              <div className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-emerald-600">
                <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-transparent text-xs font-semibold focus:outline-none text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>{language === 'hi' ? 'लॉग इन करें' : 'Login as Farmer'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Test First Login Language Trigger */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleFirstTimeDemoLogin}
                className="w-full py-2.5 px-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-extrabold rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>
                  {language === 'hi' ? 'प्रथम लॉगिन टेस्ट (Show Language Cards)' : 'Test First-Time Login (Language Cards)'}
                </span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'hi' ? 'किसान का पूरा नाम' : 'Farmer Full Name'}
              </label>
              <div className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                <User className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full bg-transparent text-xs font-medium focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'hi' ? 'मोबाइल नंबर' : 'Phone Number'}
              </label>
              <div className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                <Phone className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98000 11111"
                  className="w-full bg-transparent text-xs font-medium focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'hi' ? 'गांव (Village)' : 'Village'}
                </label>
                <input
                  type="text"
                  required
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'hi' ? 'जिला (District)' : 'District'}
                </label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black rounded-xl text-xs sm:text-sm shadow-md transition-all mt-2"
            >
              {language === 'hi' ? 'रजिस्टर करें और भाषा चुनें' : 'Register & Choose Language'}
            </button>
          </form>
        )}

        {/* Owner portal link */}
        <div className="pt-4 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            {language === 'hi' ? 'क्या आप ट्रैक्टर मालिक हैं?' : 'Are you a tractor owner?'}
          </p>
          <Link
            to="/auth/owner"
            className="inline-block mt-1 text-xs font-bold text-amber-700 hover:text-amber-800"
          >
            {language === 'hi' ? 'ट्रैक्टर मालिक पोर्टल पर जाएं →' : 'Switch to Owner Portal →'}
          </Link>
        </div>
      </div>
    </div>
  );
};
