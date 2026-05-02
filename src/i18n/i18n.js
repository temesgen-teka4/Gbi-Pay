import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: {
        greeting: "Gbi-Pay",
        prev: "Previous Reading",
        curr: "Current Reading",
        calc: "Calculate & Save",
        total: "Estimated Bill",
        noti: "Set Notification",
        history: "History",
        pay_now: "PAY NOW",
        paid: "PAID"
      }
    },
    am: {
      translation: {
        greeting: "ግቢ-ፔይ",
        prev: "ያለፈው ንባብ",
        curr: "የአሁኑ ንባብ",
        calc: "አስላ እና አስቀምጥ",
        total: "አጠቃላይ ክፍያ",
        noti: "ማሳሰቢያ አዘጋጅ",
        history: "ታሪክ",
        pay_now: "አሁኑኑ ይክፈሉ",
        paid: "ተከፍሏል"
      }
    }
  },
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false }
});

export default i18n;