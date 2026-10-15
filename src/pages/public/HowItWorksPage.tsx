import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import {
  Search,
  Calendar,
  CheckCircle2,
  Banknote,
  Tractor,
  Phone,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Sliders
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [activePersona, setActivePersona] = useState<'farmer' | 'owner'>('farmer');

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-12 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>{language === 'hi' ? 'आसान मार्गदर्शिका' : 'Simple Guide'}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            {t('home.howItWorksTitle')}
          </h1>

          <p className="text-base text-slate-600">
            {language === 'hi'
              ? 'AgriTrac पर किसान और ट्रैक्टर मालिक दोनों के लिए प्रक्रिया पारदर्शी और आसान है।'
              : 'Step-by-step workflow for both farmers and tractor owners on AgriTrac.'}
          </p>

          {/* Persona Switcher Tabs */}
          <div className="inline-flex p-1 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <button
              onClick={() => setActivePersona('farmer')}
              className={`py-2 px-6 text-xs font-bold rounded-xl transition-all ${
                activePersona === 'farmer'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'hi' ? 'किसानों के लिए (For Farmers)' : 'For Farmers'}
            </button>
            <button
              onClick={() => setActivePersona('owner')}
              className={`py-2 px-6 text-xs font-bold rounded-xl transition-all ${
                activePersona === 'owner'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'hi' ? 'ट्रैक्टर मालिकों के लिए (For Owners)' : 'For Tractor Owners'}
            </button>
          </div>
        </div>

        {/* Farmer Workflow Steps */}
        {activePersona === 'farmer' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  step: '01',
                  title: language === 'hi' ? 'ट्रैक्टर खोजें और तुलना करें' : 'Search & Compare Tractors',
                  desc: language === 'hi'
                    ? 'अपने गांव या पिन कोड के अनुसार पास में उपलब्ध महिंद्रा, स्वराज या जॉन डियर जैसे ट्रैक्टर खोजें। हॉर्सपावर और दूरी की तुलना करें।'
                    : 'Discover tractors located closest to your village. Compare horsepower, per-hour rates, and available implements.',
                  icon: Search,
                  color: 'bg-emerald-50 text-emerald-700'
                },
                {
                  step: '02',
                  title: language === 'hi' ? 'तारीख, समय और उपकरण चुनें' : 'Choose Date, Slot & Implements',
                  desc: language === 'hi'
                    ? 'जिस दिन जुताई या ढुलाई करवानी हो, तारीख और समय चुनें। साथ ही रोटावेटर, कल्टीवेटर या लेजर लेवलर जोड़ें।'
                    : 'Select your preferred work date, hours needed, and required attachments like Rotavators, Cultivators, or Levellers.',
                  icon: Calendar,
                  color: 'bg-amber-50 text-amber-700'
                },
                {
                  step: '03',
                  title: language === 'hi' ? 'पारदर्शी किराया और बुकिंग' : 'Transparent Pricing & Confirmation',
                  desc: language === 'hi'
                    ? 'स्क्रीन पर बेस किराया, ड्राइवर शुल्क और उपकरण शुल्क का स्पष्ट हिसाब देखें। बिना अग्रिम शुल्क के अनुरोध भेजें।'
                    : 'Review complete itemized pricing with zero hidden charges. Submit request directly to the tractor owner.',
                  icon: CheckCircle2,
                  color: 'bg-blue-50 text-blue-700'
                },
                {
                  step: '04',
                  title: language === 'hi' ? 'काम पूरा, सीधा भुगतान' : 'Job Done, Easy Payment',
                  desc: language === 'hi'
                    ? 'ट्रैक्टर खेत पर आता है और काम करता है। काम पूरा होने के बाद मालिक को नकद या यूपीआई से सीधा भुगतान करें।'
                    : 'Tractor arrives at your farm and performs work. Pay the owner directly in cash upon completion or via UPI.',
                  icon: Banknote,
                  color: 'bg-purple-50 text-purple-700'
                },
              ].map((st, i) => (
                <div key={i} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl ${st.color} flex items-center justify-center`}>
                      <st.icon className="w-6 h-6" />
                    </div>
                    <span className="text-3xl font-black text-slate-200">{st.step}</span>
                  </div>
                  <h3 className="font-extrabold text-lg text-slate-900">{st.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>

            <div className="text-center pt-6">
              <Link
                to="/tractors"
                className="inline-flex items-center gap-2 py-4 px-8 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black text-sm rounded-2xl shadow-lg transition-all"
              >
                <span>{t('home.findTractorBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          /* Owner Workflow Steps */
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  step: '01',
                  title: language === 'hi' ? 'अपना ट्रैक्टर मुफ़्त में लिस्ट करें' : 'List Machine for Free',
                  desc: language === 'hi'
                    ? 'अपने ट्रैक्टर का ब्रांड, मॉडल, हॉर्सपावर, फोटो और उपलब्ध उपकरण दर्ज करें। रजिस्ट्रेशन बिल्कुल मुफ़्त है।'
                    : 'Register your tractor brand, model, horsepower, photos, and attachable implements with zero listing charges.',
                  icon: Tractor,
                  color: 'bg-amber-50 text-amber-700'
                },
                {
                  step: '02',
                  title: language === 'hi' ? 'किराया और दायरा तय करें' : 'Set Your Rates & Radius',
                  desc: language === 'hi'
                    ? 'प्रति घंटा किराया, पूरे दिन का किराया और अपने गांव से कितने किलोमीटर तक आप जा सकते हैं यह खुद तय करें।'
                    : 'You decide your hourly rate, full day rate, driver charges, and maximum service operating radius.',
                  icon: Sliders,
                  color: 'bg-emerald-50 text-emerald-700'
                },
                {
                  step: '03',
                  title: language === 'hi' ? 'बुकिंग स्वीकार या अस्वीकार करें' : 'Accept or Decline Requests',
                  desc: language === 'hi'
                    ? 'जब पास का किसान बुकिंग भेजेगा, आपके फोन और डैशबोर्ड पर नोटिफिकेशन आएगा। आप अपनी सुविधा अनुसार स्वीकार कर सकते हैं।'
                    : 'Receive notifications directly when a farmer requests your tractor. Full freedom to accept or decline.',
                  icon: CheckCircle2,
                  color: 'bg-blue-50 text-blue-700'
                },
                {
                  step: '04',
                  title: language === 'hi' ? 'सीधा भुगतान और अतिरिक्त कमाई' : 'Direct Payment & Higher Earnings',
                  desc: language === 'hi'
                    ? 'किसान से काम खत्म होने पर सीधे नकद या यूपीआई में भुगतान लें। सीजन में ₹45,000+ अतिरिक्त कमाएं।'
                    : 'Collect rental payment straight from the farmer upon job completion without intermediate holding.',
                  icon: Banknote,
                  color: 'bg-purple-50 text-purple-700'
                },
              ].map((st, i) => (
                <div key={i} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl ${st.color} flex items-center justify-center`}>
                      <st.icon className="w-6 h-6" />
                    </div>
                    <span className="text-3xl font-black text-slate-200">{st.step}</span>
                  </div>
                  <h3 className="font-extrabold text-lg text-slate-900">{st.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>

            <div className="text-center pt-6">
              <Link
                to="/auth/owner"
                className="inline-flex items-center gap-2 py-4 px-8 bg-amber-600 hover:bg-amber-700 text-white font-black text-sm rounded-2xl shadow-lg transition-all"
              >
                <span>{t('home.listTractorBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
