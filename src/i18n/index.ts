import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import zh from './zh';
import en from './en';
import ja from './ja';

export type LangCode = 'zh' | 'en' | 'ja';

/** Label 寫進各語言的 i18n 字典（lang.zh / lang.en / lang.ja），不在此寫死 */
export const LANG_CODES: LangCode[] = ['zh', 'en', 'ja'];

const STORAGE_KEY = 'lang:v1';

function detectInitialLang(): LangCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as LangCode | null;
    if (saved === 'zh' || saved === 'en' || saved === 'ja') return saved;
  } catch {}
  const nav = (typeof navigator !== 'undefined' ? navigator.language : '') ?? '';
  if (nav.startsWith('ja')) return 'ja';
  if (nav.startsWith('en')) return 'en';
  return 'zh';
}

void i18n.use(initReactI18next).init({
  resources: {
    zh: { translation: zh },
    en: { translation: en },
    ja: { translation: ja },
  },
  lng: detectInitialLang(),
  fallbackLng: 'zh',
  interpolation: { escapeValue: false },
});

export function setLang(lang: LangCode): void {
  void i18n.changeLanguage(lang);
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {}
  document.documentElement.lang = lang === 'zh' ? 'zh-TW' : lang;
}

export function getLang(): LangCode {
  return (i18n.language as LangCode) || 'zh';
}

export default i18n;
