import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Wrench } from 'lucide-react';

interface EquipmentBadgeProps {
  name: string;
  selected?: boolean;
  onClick?: () => void;
  selectable?: boolean;
}

const IMPLEMENT_NAMES_HI: Record<string, string> = {
  'Rotavator': 'रोटावेटर (Rotavator)',
  'Cultivator': 'कल्टीवेटर (Cultivator)',
  'MB Plough': 'एम.बी. हल (MB Plough)',
  'Trolley': 'ट्रॉली (Trolley)',
  'Heavy Trolley': 'भारी ट्रॉली (Heavy Trolley)',
  'Disc Harrow': 'डिस्क हैरो (Disc Harrow)',
  'Laser Leveller': 'लेजर लेवलर (Laser Leveller)',
  'Multi-Crop Thresher': 'मल्टी-क्रॉप थ्रेशर (Thresher)',
  'Paddy Puddler': 'धान पडलर (Puddler)',
  'Seed Drill': 'सीड ड्रिल (Seed Drill)',
};

export const EquipmentBadge: React.FC<EquipmentBadgeProps> = ({
  name,
  selected = false,
  onClick,
  selectable = false,
}) => {
  const { language } = useLanguage();
  const label = language === 'hi' ? (IMPLEMENT_NAMES_HI[name] || name) : name;

  if (selectable) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
          selected
            ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm ring-2 ring-emerald-500/20'
            : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50'
        }`}
      >
        <Wrench className={`w-3.5 h-3.5 ${selected ? 'text-amber-300' : 'text-slate-400'}`} />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-200/60">
      <Wrench className="w-3 h-3 text-emerald-600 shrink-0" />
      <span className="truncate">{label}</span>
    </span>
  );
};
