import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { Tractor, Phone, Mail, MapPin, Heart, ShieldCheck, CheckCircle } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();

  return (
    <footer className="bg-[#12452A] text-slate-200 pt-16 pb-24 lg:pb-12 border-t border-emerald-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-emerald-800/60">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
                <Tractor className="w-6 h-6 text-[#F4C542]" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">AgriTrac</span>
            </div>
            
            <p className="text-[#F4C542] font-bold text-sm">
              {language === 'hi' ? 'हर किसान के लिए, ट्रैक्टर आसान।' : 'The Right Tractor, Right When You Need It.'}
            </p>
            
            <p className="text-emerald-100/80 text-xs sm:text-sm max-w-sm leading-relaxed">
              {language === 'hi'
                ? 'भारत का प्रमुख ट्रैक्टर रेंटल प्लेटफॉर्म जो छोटे और सीमांत किसानों को सीधे नजदीकी ट्रैक्टर मालिकों से पारदर्शी दरों पर जोड़ता है।'
                : 'India’s dedicated rural tractor rental marketplace connecting farmers directly with local tractor owners without intermediaries.'}
            </p>

            <div className="pt-2 flex items-center gap-3 text-xs text-emerald-200">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-800/80 rounded-full border border-emerald-700">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                {language === 'hi' ? '100% सत्यापित मालिक व मशीनें' : 'Verified Owners & Equipment'}
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide uppercase">
              {language === 'hi' ? 'मुख्य पृष्ठ' : 'Navigation'}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-emerald-100/70">
              <li>
                <Link to="/" className="hover:text-white transition-colors">{t('nav.home')}</Link>
              </li>
              <li>
                <Link to="/tractors" className="hover:text-white transition-colors">{t('nav.findTractors')}</Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">{t('nav.howItWorks')}</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">{t('nav.aboutUs')}</Link>
              </li>
            </ul>
          </div>

          {/* For Users */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide uppercase">
              {language === 'hi' ? 'पोर्टल' : 'Portals'}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-emerald-100/70">
              <li>
                <Link to="/auth/farmer" className="hover:text-white transition-colors">{t('nav.farmerLogin')}</Link>
              </li>
              <li>
                <Link to="/auth/owner" className="hover:text-white transition-colors">{t('nav.ownerLogin')}</Link>
              </li>
              <li>
                <Link to="/owner/tractors/new" className="hover:text-white transition-colors">
                  {language === 'hi' ? 'नया ट्रैक्टर जोड़ें' : 'List a Tractor'}
                </Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="hover:text-white transition-colors">
                  {language === 'hi' ? 'प्रशासनिक लॉगिन' : 'Admin Portal'}
                </Link>
              </li>
              <li>
                <Link to="/admin/demo" className="text-amber-300 hover:text-white transition-colors">
                  {language === 'hi' ? 'डेमो एडमिन (फैकल्टी रिव्यू)' : 'Demo Admin (Faculty Preview)'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Rural Helpline & Contact */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide uppercase">
              {language === 'hi' ? 'किसान सहायता' : 'Support'}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-emerald-100/80">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#F4C542]" />
                <span className="font-semibold text-white">1800-889-AGRI</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#F4C542]" />
                <span>support@agritrac.in</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#F4C542] shrink-0 mt-0.5" />
                <span>करनाल (हरियाणा) / मेरठ (उत्तर प्रदेश)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal & bottom line */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-200/60">
          <p>© {new Date().getFullYear()} AgriTrac Technologies India Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy-terms" className="hover:text-white transition-colors">
              {language === 'hi' ? 'गोपनीयता नीति व नियम' : 'Privacy & Terms'}
            </Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-white transition-colors">
              {language === 'hi' ? 'सहायता केंद्र' : 'Help Center'}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
