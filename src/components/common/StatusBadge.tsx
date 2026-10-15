import React from 'react';
import { BookingStatus } from '@/types/database';
import { useLanguage } from '@/context/LanguageContext';
import { Clock, CheckCircle2, PlayCircle, CheckCheck, XCircle, Ban } from 'lucide-react';

interface StatusBadgeProps {
  status: BookingStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const { language } = useLanguage();

  const configs: Record<BookingStatus, { labelHi: string; labelEn: string; bg: string; text: string; border: string; icon: React.ReactNode }> = {
    pending: {
      labelHi: 'स्वीकृति लंबित',
      labelEn: 'Pending Approval',
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      icon: <Clock className="w-3.5 h-3.5 text-amber-600" />
    },
    confirmed: {
      labelHi: 'स्वीकृत (कन्फर्म)',
      labelEn: 'Confirmed',
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
    },
    in_progress: {
      labelHi: 'काम चालू है',
      labelEn: 'In Progress',
      bg: 'bg-blue-50',
      text: 'text-blue-800',
      border: 'border-blue-200',
      icon: <PlayCircle className="w-3.5 h-3.5 text-blue-600 animate-spin" />
    },
    completed: {
      labelHi: 'पूर्ण हुआ',
      labelEn: 'Completed',
      bg: 'bg-green-100',
      text: 'text-green-900',
      border: 'border-green-300',
      icon: <CheckCheck className="w-3.5 h-3.5 text-green-700" />
    },
    rejected: {
      labelHi: 'अस्वीकृत',
      labelEn: 'Rejected',
      bg: 'bg-red-50',
      text: 'text-red-800',
      border: 'border-red-200',
      icon: <XCircle className="w-3.5 h-3.5 text-red-600" />
    },
    cancelled: {
      labelHi: 'रद्द',
      labelEn: 'Cancelled',
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      border: 'border-slate-300',
      icon: <Ban className="w-3.5 h-3.5 text-slate-500" />
    }
  };

  const conf = configs[status] || configs.pending;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${conf.bg} ${conf.text} ${conf.border} ${className}`}
    >
      {conf.icon}
      <span>{language === 'hi' ? conf.labelHi : conf.labelEn}</span>
    </span>
  );
};
