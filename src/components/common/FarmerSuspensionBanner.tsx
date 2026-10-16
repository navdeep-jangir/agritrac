import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { REACTIVATION_FEE } from '@/lib/validation';
import { AlertTriangle, CreditCard, Phone } from 'lucide-react';
import { FarmerSuspensionModal } from './FarmerSuspensionModal';

interface FarmerSuspensionBannerProps {
  onReactivated?: () => void;
  className?: string;
}

export const FarmerSuspensionBanner: React.FC<FarmerSuspensionBannerProps> = ({
  onReactivated,
  className = '',
}) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);

  if (!user?.is_suspended) return null;

  return (
    <>
      <div
        className={`p-4 sm:p-5 rounded-3xl bg-red-600 text-white shadow-lg border border-red-700 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in slide-in-from-top-2 ${className}`}
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-white/20 text-white flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6 text-amber-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-red-900/80 px-2 py-0.5 rounded-md text-red-200">
                {language === 'hi' ? 'खाता निलंबित (Account Suspended)' : 'Account Suspended'}
              </span>
              <span className="text-xs text-red-100 font-mono">
                5 {language === 'hi' ? 'रद्दीकरण' : 'Cancellations'}
              </span>
            </div>
            <h3 className="font-extrabold text-sm sm:text-base mt-1">
              {language === 'hi'
                ? 'लगातार 5 राइड्स रद्द करने के कारण आपका खाता निलंबित कर दिया गया है।'
                : 'Your account has been suspended due to 5 consecutive ride cancellations.'}
            </h3>
            <p className="text-xs text-red-100 mt-0.5 flex items-center gap-2">
              <span>
                {language === 'hi'
                  ? 'नए ट्रैक्टर बुक करने के लिए डेमो पुनः सक्रियण पूरा करें।'
                  : 'Reactivate your demo account to restore booking privileges.'}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 font-bold">
                <Phone className="w-3 h-3 text-amber-300" />
                1800-889-AGRI
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="self-start md:self-auto px-5 py-3 bg-[#F4C542] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-2xl shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0"
        >
          <CreditCard className="w-4 h-4 text-slate-950" />
          <span>
            {language === 'hi'
              ? `खाता पुनः सक्रिय करें (सिम्युलेटेड ₹${REACTIVATION_FEE})`
              : `Reactivate Account (Simulated ₹${REACTIVATION_FEE})`}
          </span>
        </button>
      </div>

      <FarmerSuspensionModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        farmerId={user.id}
        onReactivated={() => {
          setShowModal(false);
          if (onReactivated) onReactivated();
        }}
      />
    </>
  );
};
