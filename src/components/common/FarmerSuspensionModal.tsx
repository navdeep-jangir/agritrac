import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { formatCurrency } from '@/lib/utils';
import { REACTIVATION_FEE } from '@/lib/validation';
import {
  AlertTriangle,
  X,
  CreditCard,
  CheckCircle2,
  XCircle,
  Phone,
  ShieldCheck,
  Info
} from 'lucide-react';

interface FarmerSuspensionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReactivated?: () => void;
  farmerId: string;
}

export const FarmerSuspensionModal: React.FC<FarmerSuspensionModalProps> = ({
  isOpen,
  onClose,
  onReactivated,
  farmerId,
}) => {
  const { language } = useLanguage();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleSimulateFailure = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setFeedback({
        type: 'error',
        text:
          language === 'hi'
            ? 'सिम्युलेटेड भुगतान विफल हो गया या रद्द किया गया। खाता अभी भी निलंबित है।'
            : 'Simulated payment failed or was cancelled by user. Account remains suspended.',
      });
    }, 400);
  };

  const handleSimulateSuccess = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const res = AgritracStore.reactivateFarmerAccount(farmerId);
      setIsProcessing(false);
      if (res.success) {
        setFeedback({
          type: 'success',
          text:
            language === 'hi'
              ? `सिम्युलेटेड ${formatCurrency(REACTIVATION_FEE)} भुगतान सफल! आपका खाता पुनः सक्रिय हो चुका है और रद्दीकरण काउंटर 0 पर रीसेट हो गया है।`
              : `Simulated ${formatCurrency(REACTIVATION_FEE)} payment successful! Your demo account has been reactivated and cancellation counter reset to 0.`,
        });
        if (onReactivated) {
          onReactivated();
        }
      } else {
        setFeedback({
          type: 'error',
          text: res.error || 'Failed to reactivate account.',
        });
      }
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl p-6 sm:p-7 space-y-5 border border-slate-200">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-red-600 block">
                {language === 'hi' ? 'डेमो खाता निलंबन सूचना' : 'Demo Account Suspension Notice'}
              </span>
              <h3 className="text-lg font-black text-slate-900 leading-tight">
                {language === 'hi' ? 'खाता पुनः सक्रियण (Reactivation)' : 'Account Reactivation'}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notice Box */}
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-950 space-y-2 text-xs">
          <p className="font-bold text-sm">
            {language === 'hi'
              ? 'लगातार 5 राइड्स रद्द करने के कारण आपका खाता निलंबित कर दिया गया है।'
              : 'Your account has been suspended due to 5 consecutive ride cancellations.'}
          </p>
          <p className="text-red-800 leading-relaxed">
            {language === 'hi'
              ? 'AgriTrac विश्वसनीयता नियमों के अनुसार, बिना किसी संपन्न राइड के लगातार 5 बार बुकिंग रद्द करने पर खाता निलंबित हो जाता है।'
              : 'Under AgriTrac reliability rules, reaching 5 consecutive qualifying cancellations without a completed ride results in account suspension.'}
          </p>
        </div>

        {/* Demo Simulation Warning Pill */}
        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong>{language === 'hi' ? 'डेमो मोड सूचना: ' : 'Demo Mode Notice: '}</strong>
            {language === 'hi'
              ? 'यह केवल एक शैक्षणिक/प्रस्तुति डेमो है। कोई वास्तविक भुगतान गेटवे या असली पैसे शामिल नहीं हैं।'
              : 'This is a simulation for testing and demonstration only. No real payment gateway or real money is involved.'}
          </p>
        </div>

        {/* Feedback Alert if any */}
        {feedback && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 font-semibold text-xs leading-relaxed">{feedback.text}</div>
          </div>
        )}

        {/* Fee Summary */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
          <div className="flex justify-between items-center text-slate-700">
            <span>{language === 'hi' ? 'पुनः सक्रियण शुल्क:' : 'Reactivation Fee:'}</span>
            <span className="font-black text-slate-900 text-base">
              {formatCurrency(REACTIVATION_FEE)}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-500 text-[11px]">
            <span>{language === 'hi' ? 'कंडीशन रीसेट:' : 'Counter Reset:'}</span>
            <span className="font-semibold text-emerald-700">
              {language === 'hi' ? '0 रद्दीकरण पर रीसेट होगा' : 'Resets to 0 cancellations'}
            </span>
          </div>
        </div>

        {/* Support Information */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-[11px] text-slate-600 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-medium">
            <Phone className="w-3.5 h-3.5 text-emerald-700" />
            <span>Kisan Helpline: <strong>1800-889-AGRI</strong></span>
          </span>
          <span className="text-slate-400">support@agritrac.in</span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-1">
          {feedback?.type === 'success' ? (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black text-xs rounded-xl shadow transition-colors cursor-pointer"
            >
              {language === 'hi' ? 'खाता सक्रिय हुआ — बंद करें' : 'Account Active — Continue'}
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleSimulateFailure}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                {language === 'hi' ? 'विफलता सिम्युलेट करें (Cancel)' : 'Simulate Failure / Cancel'}
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleSimulateSuccess}
                className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CreditCard className="w-4 h-4 text-emerald-200" />
                <span>
                  {isProcessing
                    ? (language === 'hi' ? 'प्रक्रिया चालू...' : 'Processing...')
                    : (language === 'hi'
                        ? `सिम्युलेटेड ₹${REACTIVATION_FEE} भुगतान करें`
                        : `Confirm Simulated ₹${REACTIVATION_FEE}`)}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
