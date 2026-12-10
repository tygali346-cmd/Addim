/// <reference types="vite/client" />

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type Dictionary = Record<string, string>;
const modules = import.meta.glob<{default: Dictionary}>('./locales/*.json', { eager: true });
const locales = Object.fromEntries(Object.entries(modules).map(([path, file]) => [
  path.slice('./locales/'.length, -'.json'.length), file.default
]));
const storageKey = 'addim-locale';

function initialLocale() {
  const url = new URL(window.location.href);
  const query = url.searchParams.get('lang');
  if (query && Object.hasOwn(locales, query)) return query;
  if (/^\/en(?:\/|$)/.test(url.pathname)) return 'en';
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved && Object.hasOwn(locales, saved)) return saved;
  } catch { /* Keep the default if storage is unavailable. */ }
  return 'az';
}

const LocaleContext = createContext({
  language: 'az',
  setLanguage: (_value: string) => {},
  t: (key: string) => locales.az[key] ?? key,
  tr: (az: string, _en: string) => az,
  formatNumber: (n: number) => new Intl.NumberFormat('az').format(n),
  formatDate: (d: Date) => new Intl.DateTimeFormat('az').format(d)
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [language, setCurrent] = useState(initialLocale);
  function setLanguage(value: string) {
    if (!Object.hasOwn(locales, value)) return;
    setCurrent(value);
    const url = new URL(window.location.href);
    if (value === 'az' || value === 'en') {
      url.pathname = value === 'en' ? '/en/' : '/';
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', value);
    }
    window.history.replaceState(window.history.state, '', url);
  }
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = ['ar', 'fa', 'he', 'ur'].some(code =>
      language === code || language.startsWith(code + '-')) ? 'rtl' : 'ltr';
    try { window.localStorage.setItem(storageKey, language); } catch { /* Optional persistence. */ }
  }, [language]);
  const dictionary = locales[language] ?? locales.az;
  return <LocaleContext.Provider value={{
    language, setLanguage,
    t: key => dictionary[key] ?? locales.en[key] ?? locales.az[key] ?? key,
    tr: (az, en) => language === 'az' ? az : en,
    formatNumber: n => new Intl.NumberFormat(language).format(n),
    formatDate: d => new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(d)
  }}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);
