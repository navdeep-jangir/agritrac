import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import hi from './hi.json';
import pa from './pa.json';
import gu from './gu.json';
import mr from './mr.json';
import bn from './bn.json';
import ta from './ta.json';

const savedLang = localStorage.getItem('agritrac_lang_v1') || 'hi';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      pa: { translation: pa },
      gu: { translation: gu },
      mr: { translation: mr },
      bn: { translation: bn },
      ta: { translation: ta },
    },
    lng: savedLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
