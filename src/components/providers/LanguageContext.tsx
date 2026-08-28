"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "si" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (siText: string, enText: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "si",
  setLanguage: () => {},
  t: (si, en) => si,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("si");

  useEffect(() => {
    const saved = localStorage.getItem("sinhalaminutes_lang") as Language;
    if (saved && (saved === "si" || saved === "en")) {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("sinhalaminutes_lang", lang);
  };

  const t = (siText: string, enText: string) => {
    return language === "si" ? siText : enText;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
