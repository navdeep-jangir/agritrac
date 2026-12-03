import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Navigation, X, Loader2 } from 'lucide-react';
import { POPULAR_AGRI_LOCATIONS } from '@/lib/locationService';
import { useLanguage } from '@/context/LanguageContext';

interface LocationAutocompleteProps {
  value: string;
  onChange: (val: string) => void;
  onDetectGPS?: () => void;
  isDetecting?: boolean;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({
  value,
  onChange,
  onDetectGPS,
  isDetecting = false,
  placeholder,
  required = false,
  className = '',
}) => {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredSuggestions = POPULAR_AGRI_LOCATIONS.filter((loc) =>
    !value.trim()
      ? true
      : loc.toLowerCase().includes(value.toLowerCase().trim())
  ).slice(0, 6);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="flex items-center gap-2 p-3 bg-[#F3F3F3] border border-slate-200 rounded-2xl focus-within:ring-2 focus-within:ring-[#143D24] focus-within:bg-white transition-all">
        <MapPin className="w-5 h-5 text-emerald-700 shrink-0" />
        <input
          type="text"
          required={required}
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          placeholder={
            placeholder ||
            (language === 'hi'
              ? 'अपना गाँव, कस्बा या जिला लिखें (उदा. Jaipur, Karnal)'
              : 'Enter village, town, or district (e.g. Jaipur, Karnal)')
          }
          className="w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none placeholder:text-slate-400"
        />

        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setIsOpen(true);
            }}
            aria-label="Clear location"
            className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {onDetectGPS && (
          <button
            type="button"
            onClick={onDetectGPS}
            disabled={isDetecting}
            title={language === 'hi' ? 'मेरा स्थान पहचानें (GPS)' : 'Detect my location (GPS)'}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer transition disabled:opacity-60"
          >
            {isDetecting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700" />
            ) : (
              <Navigation className="w-3.5 h-3.5 text-emerald-700" />
            )}
            <span className="hidden sm:inline">
              {isDetecting
                ? language === 'hi'
                  ? 'खोज रहे हैं...'
                  : 'Detecting...'
                : language === 'hi'
                ? 'GPS'
                : 'GPS'}
            </span>
          </button>
        )}
      </div>

      {isOpen && filteredSuggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden py-1.5">
          <div className="px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
            {language === 'hi' ? 'सुझाए गए गाँव व शहर' : 'Suggested Villages & Cities'}
          </div>
          {filteredSuggestions.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => {
                onChange(loc);
                setIsOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left text-xs sm:text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-900 flex items-center gap-2 cursor-pointer transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{loc}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
