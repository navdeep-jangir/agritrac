import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { ShieldCheck, FileText, Lock, CheckCircle2 } from 'lucide-react';

export const PrivacyTermsPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms');

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-12 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex p-3 rounded-2xl bg-emerald-50 text-emerald-700">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {language === 'hi' ? 'गोपनीयता नीति व नियम एवं शर्तें' : 'Privacy Policy & Terms of Service'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {language === 'hi'
              ? 'AgriTrac प्लेटफॉर्म पर सुरक्षित, पारदर्शी और भरोसेमंद किराए के नियम।'
              : 'Terms governing tractor rentals, pricing assurance, cancellation rules, and data privacy.'}
          </p>

          <div className="inline-flex p-1 bg-white rounded-2xl border border-slate-200 shadow-sm mt-4">
            <button
              onClick={() => setActiveTab('terms')}
              className={`py-2 px-6 text-xs font-bold rounded-xl transition-all ${
                activeTab === 'terms' ? 'bg-[#1F6B3B] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'hi' ? 'किराया नियम व शर्तें' : 'Terms of Service'}
            </button>
            <button
              onClick={() => setActiveTab('privacy')}
              className={`py-2 px-6 text-xs font-bold rounded-xl transition-all ${
                activeTab === 'privacy' ? 'bg-[#1F6B3B] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'hi' ? 'डेटा गोपनीयता नीति' : 'Privacy Policy'}
            </button>
          </div>
        </div>

        {activeTab === 'terms' ? (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                1. {language === 'hi' ? 'प्लेटफॉर्म की भूमिका' : 'Nature of the Platform'}
              </h2>
              <p>
                {language === 'hi'
                  ? 'AgriTrac एक डिजिटल एग्रीगेटर प्लेटफॉर्म है जो किसानों को सीधे स्थानीय ट्रैक्टर मालिकों से जोड़ता है। हम किराए की दरों में पूरी पारदर्शिता सुनिश्चित करते हैं और कोई गुप्त कमीशन नहीं लेते।'
                  : 'AgriTrac is a peer-to-peer tractor rental technology platform facilitating direct connections between farmers and machine owners with zero hidden markups.'}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                2. {language === 'hi' ? 'किराया और भुगतान नियम' : 'Pricing & Payment Terms'}
              </h2>
              <p>
                {language === 'hi'
                  ? 'किसान "काम पूरा होने पर नकद" (Cash on Job Completion) या सुरक्षित यूपीआई ऑनलाइन भुगतान चुन सकते हैं। खेत में काम पूरा होने और संतुष्टि के बाद ही नकद भुगतान किया जाना चाहिए।'
                  : 'Farmers can choose Cash on Job Completion or instant UPI. Cash is paid directly to the tractor owner only after the requested work is fully delivered.'}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                3. {language === 'hi' ? 'बुकिंग रद्दीकरण और टकराव निवारण' : 'Cancellations & Collision Prevention'}
              </h2>
              <p>
                {language === 'hi'
                  ? 'सिस्टम स्वचालित रूप से एक ही ट्रैक्टर की ओवरलैपिंग बुकिंग को रोकता है। यदि कोई मालिक या किसान 24 घंटे पहले बुकिंग रद्द करता है, तो कोई जुर्माना नहीं लगाया जाता है।'
                  : 'Overlapping bookings on identical tractor time slots are blocked at the database level. Cancellations initiated with reasonable notice incur zero penalties.'}
              </p>
            </section>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                1. {language === 'hi' ? 'डेटा संग्रहण' : 'Data We Collect'}
              </h2>
              <p>
                {language === 'hi'
                  ? 'हम केवल जरूरी जानकारी जैसे किसान का नाम, मोबाइल नंबर, गांव और खेत का स्थान एकत्र करते हैं ताकि ट्रैक्टर आपके खेत तक सही समय पर पहुंच सके।'
                  : 'We collect minimal necessary personal information including farmer name, contact number, village location, and machine details to coordinate physical arrivals.'}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                2. {language === 'hi' ? 'डेटा सुरक्षा' : 'Security & No Commercial Resale'}
              </h2>
              <p>
                {language === 'hi'
                  ? 'हम किसी भी किसान या ट्रैक्टर मालिक का डेटा किसी तीसरे पक्ष की मार्केटिंग कंपनी को नहीं बेचते हैं।'
                  : 'We never sell, rent, or trade farmer personal or operational data to external marketing vendors.'}
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
