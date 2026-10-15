import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/context/LanguageContext';
import { formatCurrency } from '@/lib/utils';
import { ShieldCheck, Info } from 'lucide-react';

interface PriceBreakdownProps {
  baseRental: number;
  driverCharges: number;
  equipmentCharges: number;
  serviceFee: number;
  total: number;
  durationHours: number;
  hourlyRate: number;
  withDriver: boolean;
  selectedImplementsCount: number;
}

export const PriceBreakdown: React.FC<PriceBreakdownProps> = ({
  baseRental,
  driverCharges,
  equipmentCharges,
  serviceFee,
  total,
  durationHours,
  hourlyRate,
  withDriver,
  selectedImplementsCount,
}) => {
  const { t } = useTranslation();
  const { language } = useLanguage();

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 className="font-extrabold text-slate-900 text-base">
          {t('booking.priceSummary')}
        </h3>
        <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
          {language === 'hi' ? '100% पारदर्शी' : 'Zero Hidden Charges'}
        </span>
      </div>

      <div className="space-y-3 text-xs sm:text-sm">
        {/* Base Rental */}
        <div className="flex justify-between items-center text-slate-600">
          <div>
            <span className="font-medium">{t('booking.baseRental')}</span>
            <span className="block text-[11px] text-slate-400">
              ₹{hourlyRate}/hr × {durationHours} {t('booking.hours')}
            </span>
          </div>
          <span className="font-bold text-slate-800">{formatCurrency(baseRental)}</span>
        </div>

        {/* Driver Charges */}
        {withDriver ? (
          <div className="flex justify-between items-center text-slate-600">
            <div>
              <span className="font-medium">{t('booking.driverFee')}</span>
              <span className="block text-[11px] text-slate-400">
                {language === 'hi' ? 'अनुभवी ड्राइवर सहित' : 'Experienced tractor operator'}
              </span>
            </div>
            <span className="font-bold text-slate-800">{formatCurrency(driverCharges)}</span>
          </div>
        ) : (
          <div className="flex justify-between items-center text-slate-400 text-xs">
            <span>{t('booking.driverFee')}</span>
            <span>{language === 'hi' ? 'शून्य (स्वयं चलाएं)' : '₹0 (Self-drive)'}</span>
          </div>
        )}

        {/* Equipment Attachments */}
        {selectedImplementsCount > 0 ? (
          <div className="flex justify-between items-center text-slate-600">
            <div>
              <span className="font-medium">{t('booking.equipmentFee')}</span>
              <span className="block text-[11px] text-slate-400">
                {selectedImplementsCount} {language === 'hi' ? 'उपकरण जोड़े गए' : 'implements attached'}
              </span>
            </div>
            <span className="font-bold text-slate-800">{formatCurrency(equipmentCharges)}</span>
          </div>
        ) : (
          <div className="flex justify-between items-center text-slate-400 text-xs">
            <span>{t('booking.equipmentFee')}</span>
            <span>₹0</span>
          </div>
        )}

        {/* Platform Fee */}
        <div className="flex justify-between items-center text-slate-600">
          <div className="flex items-center gap-1">
            <span className="font-medium">{t('booking.serviceFee')}</span>
            <span title="Support, booking assurance and direct farmer insurance" className="cursor-help">
              <Info className="w-3.5 h-3.5 text-slate-400" />
            </span>
          </div>
          <span className="font-bold text-slate-800">{formatCurrency(serviceFee)}</span>
        </div>
      </div>

      {/* Total Amount */}
      <div className="pt-3 border-t-2 border-dashed border-slate-200 flex justify-between items-baseline">
        <div>
          <span className="text-sm font-extrabold text-slate-900 block">{t('booking.total')}</span>
          <span className="text-[11px] text-emerald-700 font-semibold">{t('booking.noHiddenFees')}</span>
        </div>
        <div className="text-2xl font-black text-[#1F6B3B]">
          {formatCurrency(total)}
        </div>
      </div>

      <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>
          {language === 'hi'
            ? 'काम पूरा होने पर किसान नकद या यूपीआई से सीधा भुगतान कर सकते हैं।'
            : 'Payment can be made in cash directly upon field job completion or via UPI.'}
        </span>
      </div>
    </div>
  );
};
