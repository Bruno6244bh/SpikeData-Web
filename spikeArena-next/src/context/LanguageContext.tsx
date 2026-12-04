"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { translations, type Language, type TranslationDictionary } from "@/i18n/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: TranslationDictionary;
  formatDate: (date: Date | string | number, options?: Intl.DateTimeFormatOptions) => string;
  formatTime: (date: Date | string | number, options?: Intl.DateTimeFormatOptions) => string;
}

const STORAGE_KEY = "spikearena_lang";

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({
  children,
  initialLanguage = "en",
}: {
  children: ReactNode;
  initialLanguage?: Language;
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if ((saved === "en" || saved === "pt") && saved !== initialLanguage) {
        setLanguageState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, [initialLanguage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
      document.cookie = `${STORAGE_KEY}=${language}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
      document.title =
        language === "pt"
          ? "SpikeArena — Hub de Minigames Valorant"
          : "SpikeArena — Valorant Minigames Hub";
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === "en" ? "pt" : "en"));
  };

  const t = translations[language];

  const formatDate = (date: Date | string | number, options?: Intl.DateTimeFormatOptions): string => {
    const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date;
    const locale = language === "pt" ? "pt-BR" : "en-US";
    return d.toLocaleDateString(locale, options);
  };

  const formatTime = (date: Date | string | number, options?: Intl.DateTimeFormatOptions): string => {
    const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date;
    const locale = language === "pt" ? "pt-BR" : "en-US";
    return d.toLocaleTimeString(locale, options);
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        formatDate,
        formatTime,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
