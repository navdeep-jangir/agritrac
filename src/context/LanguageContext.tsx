import React, { createContext, useContext, useState, useEffect } from 'react';
import i18n from '@/locales/i18n';
import { AgritracStore } from '@/lib/store';
import { LanguageCode } from '@/types/database';

export interface LanguageMeta {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  flag?: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil' },
];

const VALID_CODES = new Set<LanguageCode>(['hi', 'en', 'pa', 'gu', 'mr', 'bn', 'ta']);

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  showOnboardingModal: boolean;
  setShowOnboardingModal: (show: boolean) => void;
  completeLanguageOnboarding: (lang: LanguageCode) => void;
  supportedLanguages: LanguageMeta[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('agritrac_lang_v1') as LanguageCode;
    return VALID_CODES.has(saved) ? saved : 'hi';
  });

  const [showOnboardingModal, setShowOnboardingModal] = useState<boolean>(false);

  useEffect(() => {
    i18n.changeLanguage(language);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: LanguageCode) => {
    if (!VALID_CODES.has(lang)) return;
    setLanguageState(lang);
    localStorage.setItem('agritrac_lang_v1', lang);
    i18n.changeLanguage(lang);
    document.documentElement.lang = lang;
    AgritracStore.setUserLanguage(lang);
  };

  const completeLanguageOnboarding = (lang: LanguageCode) => {
    setLanguage(lang);
    setShowOnboardingModal(false);
    const currentUser = AgritracStore.getCurrentUser();
    currentUser.has_completed_language_onboarding = true;
    currentUser.preferred_language = lang;
    AgritracStore.setCurrentUser(currentUser);
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        showOnboardingModal,
        setShowOnboardingModal,
        completeLanguageOnboarding,
        supportedLanguages: SUPPORTED_LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
