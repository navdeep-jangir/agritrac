import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import {
  Tractor,
  Heart,
  ShieldCheck,
  Users,
  Target,
  ArrowRight,
  Sparkles,
  MapPin,
  CheckCircle2
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-12 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>{language === 'hi' ? 'भारतीय कृषि का डिजिटल सशक्तिकरण' : 'Empowering Indian Smallholder Agriculture'}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {language === 'hi' ? 'हर किसान के लिए, ट्रैक्टर आसान' : 'The Right Tractor, Right When You Need It.'}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            {language === 'hi'
              ? 'AgriTrac भारत का पहला पारदर्शी, सीधा और विश्वसनीय ट्रैक्टर रेंटल प्लेटफॉर्म है, जो छोटे और सीमांत किसानों को सीधे नजदीकी ट्रैक्टर मालिकों से जोड़ता है।'
              : 'AgriTrac is India’s transparent tractor rental marketplace connecting small and marginal farmers directly with verified local tractor owners.'}
          </p>
        </div>

        {/* 3 Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">
              {language === 'hi' ? 'बिचौलियों से मुक्ति' : 'Zero Middlemen'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {language === 'hi'
                ? 'किसान सीधे ट्रैक्टर मालिक से बात करते हैं। कोई कमीशन एजेंट या दलाली शुल्क नहीं।'
                : 'Direct connection between farmers and machine owners without commission middlemen.'}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">
              {language === 'hi' ? 'पारदर्शी किराया' : 'Transparent Pricing'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {language === 'hi'
                ? 'प्रति घंटा दर, ड्राइवर शुल्क और उपकरण का स्पष्ट विवरण बुकिंग से पहले दिखाई देता है।'
                : 'Clear per-hour rates, driver charges, and implement fees visible upfront.'}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">
              {language === 'hi' ? 'ग्रामीण-अनुकूल डिजाइन' : 'Rural-First Experience'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {language === 'hi'
                ? 'पूर्ण हिंदी और अंग्रेजी भाषा समर्थन, बड़े बटन, आसान नेविगेशन और कम इंटरनेट पर भी तेज।'
                : 'Full bilingual Hindi & English UI, large touch controls, and low-bandwidth optimization.'}
            </p>
          </div>
        </div>

        {/* Mission Statement Card */}
        <div className="bg-gradient-to-br from-[#12452A] to-emerald-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl space-y-6">
          <div className="max-w-2xl">
            <span className="text-xs font-black uppercase tracking-widest text-[#F4C542] block mb-2">
              {language === 'hi' ? 'हमारा संकल्प' : 'Our Commitment'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black">
              {language === 'hi' ? 'किफायती मशीनीकरण हर खेत तक पहुंचे' : 'Democratizing Farm Mechanization for All'}
            </h2>
            <p className="text-sm sm:text-base text-emerald-100/90 mt-4 leading-relaxed">
              {language === 'hi'
                ? 'भारत में 85% से अधिक किसान छोटे और सीमांत हैं, जिनके पास खुद का ट्रैक्टर खरीदने के संसाधन नहीं होते। हमारा उद्देश्य उनके खेत में समय पर और सही दर पर आधुनिक तकनीक पहुंचाना है।'
                : 'Over 85% of Indian farmers are small and marginal who cannot afford high tractor capital investments. AgriTrac brings modern mechanization to their fingertips on-demand.'}
            </p>
          </div>

          <div className="pt-4 flex flex-wrap gap-4">
            <Link
              to="/tractors"
              className="py-3 px-6 bg-[#F4C542] hover:bg-amber-400 text-slate-950 font-black rounded-2xl text-xs sm:text-sm shadow transition-colors flex items-center gap-2"
            >
              <span>{t('home.findTractorBtn')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/auth/owner"
              className="py-3 px-6 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-2xl text-xs sm:text-sm border border-emerald-600 transition-colors"
            >
              <span>{t('home.listTractorBtn')}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
