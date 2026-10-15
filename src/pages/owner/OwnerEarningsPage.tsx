import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { formatCurrency, formatDate } from '@/lib/utils';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  Banknote,
  Clock,
  Calendar,
  ChevronLeft,
  Tractor,
  Download,
  TrendingUp,
  CreditCard,
  CheckCircle2
} from 'lucide-react';

export const OwnerEarningsPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const ownerId = user?.id || 'user-owner-1';
  const ownerBookings = AgritracStore.getOwnerBookings(ownerId);
  const completed = ownerBookings.filter(b => b.status === 'completed');

  const totalEarnings = completed.reduce((sum, b) => sum + b.total_amount, 0);
  const totalHoursWorked = completed.reduce((sum, b) => sum + b.duration_hours, 0);
  const cashTotal = completed.filter(b => b.payment_method === 'cash').reduce((sum, b) => sum + b.total_amount, 0);
  const onlineTotal = completed.filter(b => b.payment_method === 'upi').reduce((sum, b) => sum + b.total_amount, 0);

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-8 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/owner/dashboard"
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-emerald-800"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{language === 'hi' ? 'मालिक डैशबोर्ड' : 'Owner Dashboard'}</span>
          </Link>
          <button
            onClick={() => alert(language === 'hi' ? 'कमाई स्टेटमेंट डाउनलोड हो गया।' : 'Earnings statement downloaded.')}
            className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'स्टेटमेंट डाउनलोड करें' : 'Download Statement'}</span>
          </button>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Banknote className="w-7 h-7 text-emerald-700" />
            <span>{language === 'hi' ? 'कमाई और बुकिंग इतिहास' : 'Earnings & Completed History'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'hi'
              ? 'आपके ट्रैक्टरों द्वारा की गई कुल कमाई, घंटे और नकद/यूपीआई भुगतान का पूरा हिसाब।'
              : 'Complete financial statement of rental payouts, worked hours, and payment reconciliation.'}
          </p>
        </div>

        {/* 4 Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {t('owner.totalEarnings')}
            </span>
            <span className="text-2xl font-black text-emerald-700 block mt-1">
              {formatCurrency(totalEarnings)}
            </span>
            <span className="text-[10px] text-emerald-600 font-bold mt-1 inline-flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {completed.length} {language === 'hi' ? 'पूर्ण बुकिंग' : 'Jobs Completed'}
            </span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {language === 'hi' ? 'कुल कार्य घंटे' : 'Total Field Hours'}
            </span>
            <span className="text-2xl font-black text-slate-900 block mt-1">
              {totalHoursWorked} hrs
            </span>
            <span className="text-[10px] text-slate-400 mt-1 block">
              {language === 'hi' ? 'खेत जुताई व ढुलाई' : 'Tillage & Haulage'}
            </span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {language === 'hi' ? 'नकद प्राप्त (Cash)' : 'Cash Collected'}
            </span>
            <span className="text-2xl font-black text-amber-700 block mt-1">
              {formatCurrency(cashTotal)}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 block">
              {language === 'hi' ? 'काम पूरा होने पर नकद' : 'Direct on-field cash'}
            </span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {language === 'hi' ? 'यूपीआई भुगतान (Online)' : 'UPI / Online'}
            </span>
            <span className="text-2xl font-black text-blue-700 block mt-1">
              {formatCurrency(onlineTotal)}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 block">
              {language === 'hi' ? 'सीधे बैंक खाते में' : 'Direct to bank account'}
            </span>
          </div>
        </div>

        {/* Completed Bookings Table */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
          <h2 className="text-lg font-black text-slate-900">
            {language === 'hi' ? 'पूर्ण किए गए कार्यों की रसीद सूची' : 'Completed Bookings History'}
          </h2>

          {completed.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              {language === 'hi' ? 'अभी कोई पूर्ण कार्य दर्ज नहीं है।' : 'No completed jobs recorded yet.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-bold">Booking ID</th>
                    <th className="pb-3 font-bold">{language === 'hi' ? 'किसान' : 'Farmer'}</th>
                    <th className="pb-3 font-bold">{language === 'hi' ? 'ट्रैक्टर व उपकरण' : 'Machine'}</th>
                    <th className="pb-3 font-bold">{t('booking.date')}</th>
                    <th className="pb-3 font-bold">{language === 'hi' ? 'अवधि' : 'Hours'}</th>
                    <th className="pb-3 font-bold">{language === 'hi' ? 'भुगतान तरीका' : 'Payment'}</th>
                    <th className="pb-3 font-bold text-right">{language === 'hi' ? 'प्राप्त राशि' : 'Amount'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completed.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-mono font-bold text-slate-500">#{b.id.slice(-6)}</td>
                      <td className="py-3 font-bold text-slate-900">{b.farmer_name}</td>
                      <td className="py-3 text-slate-700">{b.tractor?.brand} {b.tractor?.model}</td>
                      <td className="py-3 text-slate-600">{formatDate(b.work_date, language)}</td>
                      <td className="py-3 text-slate-600 font-semibold">{b.duration_hours} hrs</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                          {b.payment_method} • {b.payment_status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-black text-emerald-800">
                        {formatCurrency(b.total_amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
