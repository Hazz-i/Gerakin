import React, { createContext, useContext, useEffect, useState } from 'react';

export type Locale = 'id' | 'en';

const STORAGE_KEY = 'gerakin_locale';

function readInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    // ignore storage errors
  }
  return 'id';
}

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: (idText: string, enText: string) => string;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: 'id',
  setLocale: () => undefined,
  toggleLocale: () => undefined,
  t: (idText) => idText,
});

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore storage errors
    }
  }, [locale]);

  const setLocale = (next: Locale) => setLocaleState(next);
  const toggleLocale = () => setLocaleState((prev) => (prev === 'id' ? 'en' : 'id'));
  const t = (idText: string, enText: string) => (locale === 'en' ? enText : idText);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, toggleLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
