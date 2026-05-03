import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ja from './locales/ja.json';

i18n.use(initReactI18next).init({
  resources: {
    ja: ja,
    en: { translation: { "dashboard": "Dashboard" } }
  },
  lng: "en", // default language
  fallbackLng: "en"
});

export default i18n;
