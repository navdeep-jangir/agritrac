import React from 'react';
import { BookingStatus } from '@/types/database';
import { useLanguage } from '@/context/LanguageContext';
import { Check, Clock, Tractor, ThumbsUp, AlertCircle } from 'lucide-react';

interface BookingTimelineProps {
  status: BookingStatus;
  rejectionReason?: string;
}

export const BookingTimeline: React.FC<BookingTimelineProps> = ({ status, rejectionReason }) => {
  const { language } = useLanguage();

  if (status === 'rejected') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 text-red-900 flex items-start gap-3">
        <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-sm">
            {language === 'hi' ? 'बुकिंग अस्वीकृत कर दी गई' : 'Booking Request Rejected by Owner'}
          </h4>
          <p className="text-xs text-red-700 mt-1">
            {language === 'hi' ? 'कारण:' : 'Reason:'} {rejectionReason || (language === 'hi' ? 'मालिक इस समय उपलब्ध नहीं है।' : 'Tractor owner is unavailable for this slot.')}
          </p>
        </div>
      </div>
    );
  }

  if (status === 'cancelled') {
    return (
      <div className="bg-slate-100 border border-slate-300 rounded-2xl p-4 sm:p-5 text-slate-800 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-slate-500" />
        <span className="text-xs sm:text-sm font-semibold">
          {language === 'hi' ? 'यह बुकिंग रद्द कर दी गई है।' : 'This booking has been cancelled.'}
        </span>
      </div>
    );
  }

  const steps = [
    {
      id: 'pending',
      titleHi: 'अनुरोध भेजा गया',
      titleEn: 'Request Sent',
      descHi: 'मालिक की स्वीकृति की प्रतीक्षा',
      descEn: 'Awaiting owner response',
      icon: <Clock className="w-4 h-4" />,
    },
    {
      id: 'confirmed',
      titleHi: 'मालिक ने स्वीकारा',
      titleEn: 'Owner Confirmed',
      descHi: 'ट्रैक्टर तय समय पर पहुंचेगा',
      descEn: 'Tractor scheduled',
      icon: <Check className="w-4 h-4" />,
    },
    {
      id: 'in_progress',
      titleHi: 'खेत पर काम चालू',
      titleEn: 'Work in Progress',
      descHi: 'ट्रैक्टर खेत में जुताई कर रहा है',
      descEn: 'Field work underway',
      icon: <Tractor className="w-4 h-4" />,
    },
    {
      id: 'completed',
      titleHi: 'काम पूर्ण हुआ',
      titleEn: 'Completed',
      descHi: 'भुगतान व रेटिंग पूरी हुई',
      descEn: 'Work finished & verified',
      icon: <ThumbsUp className="w-4 h-4" />,
    },
  ];

  const getStepStatus = (stepId: string) => {
    const order = ['pending', 'confirmed', 'in_progress', 'completed'];
    const currentIndex = order.indexOf(status);
    const stepIndex = order.indexOf(stepId);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm">
      <h3 className="font-extrabold text-slate-900 text-sm sm:text-base mb-6">
        {language === 'hi' ? 'बुकिंग स्थिति यात्रा (Live Tracking)' : 'Booking Journey & Tracking'}
      </h3>

      <div className="relative">
        <div className="hidden sm:block absolute top-5 left-6 right-6 h-1 bg-slate-100 -z-0" />

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 sm:gap-2 relative z-10">
          {steps.map((step) => {
            const state = getStepStatus(step.id);
            return (
              <div key={step.id} className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
                {/* Circle Icon */}
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-xs transition-all shadow-sm ${
                    state === 'completed'
                      ? 'bg-emerald-600 text-white'
                      : state === 'current'
                      ? 'bg-amber-400 text-slate-950 ring-4 ring-amber-100 font-extrabold animate-pulse'
                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                >
                  {step.icon}
                </div>

                {/* Text Labels */}
                <div className="flex-1 sm:flex-initial">
                  <p
                    className={`text-xs font-bold leading-tight ${
                      state === 'current'
                        ? 'text-amber-800'
                        : state === 'completed'
                        ? 'text-emerald-900'
                        : 'text-slate-400'
                    }`}
                  >
                    {language === 'hi' ? step.titleHi : step.titleEn}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    {language === 'hi' ? step.descHi : step.descEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
