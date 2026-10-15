import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { Phone, Mail, MapPin, MessageSquare, Send, CheckCircle2, Headphones } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Booking Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setName('');
      setPhone('');
      setMessage('');
      setSubmitted(false);
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-12 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
            <Headphones className="w-4 h-4 text-emerald-700" />
            <span>{language === 'hi' ? '24/7 किसान सहायता केंद्र' : '24/7 Farmer Support'}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            {language === 'hi' ? 'संपर्क करें व सहायता प्राप्त करें' : 'Contact Us & Get Help'}
          </h1>

          <p className="text-base text-slate-600">
            {language === 'hi'
              ? 'ट्रैक्टर बुकिंग, भुगतान या किसी भी समस्या के लिए हमारी किसान हेल्पलाइन पर संपर्क करें।'
              : 'Reach our dedicated rural support team for tractor bookings, payments, or assistance.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-gradient-to-br from-[#12452A] to-emerald-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl space-y-6">
              <h2 className="text-xl font-black text-[#F4C542]">
                {language === 'hi' ? 'सीधा संपर्क विवरण' : 'Direct Helpline Channels'}
              </h2>

              <div className="space-y-4 text-xs sm:text-sm text-emerald-100">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-800 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <span className="text-[11px] text-emerald-300 block font-semibold">Toll-Free Helpline:</span>
                    <strong className="text-white text-base">1800-889-AGRI (2474)</strong>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-800 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <span className="text-[11px] text-emerald-300 block font-semibold">WhatsApp Farmer Care:</span>
                    <strong className="text-white text-base">+91 98765 00123</strong>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-800 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <span className="text-[11px] text-emerald-300 block font-semibold">Official Email:</span>
                    <span className="text-white font-medium">support@agritrac.in</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-800 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <span className="text-[11px] text-emerald-300 block font-semibold">Regional Centers:</span>
                    <span className="text-white font-medium">करनाल (हरियाणा) / मेरठ (उत्तर प्रदेश)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Message Form (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                {language === 'hi' ? 'हमें संदेश भेजें' : 'Send us a Message'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'hi' ? 'हम 2 घंटे के भीतर आपसे संपर्क करेंगे।' : 'Our support agents typically respond within 2 hours.'}
              </p>
            </div>

            {submitted ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2 animate-in fade-in">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <h3 className="text-base font-bold text-slate-900">
                  {language === 'hi' ? 'संदेश सफलतापूर्वक भेजा गया!' : 'Message Sent Successfully!'}
                </h3>
                <p className="text-xs text-slate-600">
                  {language === 'hi' ? 'हमारी टीम जल्द ही आपसे फोन पर बात करेगी।' : 'Our rural executive will get in touch shortly.'}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'hi' ? 'आपका नाम' : 'Your Name'}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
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
                      placeholder="+91 98000 00000"
                      className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'hi' ? 'विषय (Subject)' : 'Subject'}
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    <option value="Booking Inquiry">{language === 'hi' ? 'ट्रैक्टर बुकिंग सहायता' : 'Tractor Booking Inquiry'}</option>
                    <option value="Owner Registration">{language === 'hi' ? 'ट्रैक्टर लिस्टिंग में मदद' : 'Owner Listing Assistance'}</option>
                    <option value="Payment Issue">{language === 'hi' ? 'भुगतान संबंधी सवाल' : 'Payment Question'}</option>
                    <option value="Feedback">{language === 'hi' ? 'सुझाव या शिकायत' : 'Feedback or Complaint'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'hi' ? 'संदेश या समस्या लिखें' : 'Message'}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={language === 'hi' ? 'अपनी बात विस्तार से लिखें...' : 'How can we help you?'}
                    className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="py-3 px-6 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{language === 'hi' ? 'संदेश भेजें' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
