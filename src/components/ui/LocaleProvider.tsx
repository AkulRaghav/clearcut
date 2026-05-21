"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Locale, t as translate, getLocaleFromStorage, setLocaleToStorage } from "@/lib/i18n";

interface LocaleContextType {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
}

const LocaleContext = createContext<LocaleContextType>({
  locale: "en",
  setLocale: () => {},
  t: (key) => key,
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    setLocaleState(getLocaleFromStorage());
  }, []);

  function setLocale(l: Locale) {
    setLocaleState(l);
    setLocaleToStorage(l);
  }

  function t(key: string) {
    return translate(key, locale);
  }

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
