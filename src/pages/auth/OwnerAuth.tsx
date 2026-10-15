import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Tractor, Phone, User, MapPin, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

export const OwnerAuth: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('+91 98123 45678');
  const [fullName, setFullName] = useState('');
  const [village, setVillage] = useState('निसिंग (Nissing)');
  const [district, setDistrict] = useState('करनाल (Karnal)');
  const [state, setState] = useState('हरियाणा (Haryana)');
  const [pincode, setPincode] = useState('132024');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login('owner', phone);
    navigate('/owner/dashboard');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register('owner', {
      full_name: fullName || 'बलविंदर सिंह (Balwinder Singh)',
      phone,
      village,
      district,
      state,
      postal_code: pincode,
    });
    navigate('/owner/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-amber-600 text-white shadow-md">
            <Tractor className="w-8 h-8 text-amber-200" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {language === 'hi' ? 'ट्रैक्टर मालिक पोर्टल' : 'Tractor Owner Portal'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            {language === 'hi'
              ? 'अपना ट्रैक्टर लिस्ट करें और हर महीने ₹45,000+ तक कमाएं'
              : 'List your machines and manage direct farmer booking requests'}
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
            {language === 'hi' ? 'नया मालिक रजिस्टर' : 'Register Machine'}
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'hi' ? 'मालिक का मोबाइल नंबर' : 'Owner Phone Number'}
              </label>
              <div className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-amber-500">
                <Phone className="w-4 h-4 text-amber-600 shrink-0" />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98123 45678"
                  className="w-full bg-transparent text-xs font-semibold focus:outline-none text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>{language === 'hi' ? 'मालिक डैशबोर्ड खोलें' : 'Login to Owner Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'hi' ? 'मालिक का पूरा नाम' : 'Owner Full Name'}
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="उदा. बलविंदर सिंह"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'hi' ? 'मोबाइल नंबर' : 'Phone Number'}
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              />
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
              className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-xl text-xs sm:text-sm shadow-md transition-all mt-2"
            >
              {language === 'hi' ? 'मालिक खाता बनाएं' : 'Create Owner Account'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-slate-100 text-center">
          <Link
            to="/auth/farmer"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
          >
            ← {language === 'hi' ? 'किसान पोर्टल पर लौटें' : 'Back to Farmer Portal'}
          </Link>
        </div>
      </div>
    </div>
  );
};
