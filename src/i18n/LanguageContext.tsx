import React, { createContext, useContext, useState } from 'react';

export type AppLang = 'en' | 'ta';

interface LanguageContextValue {
  lang: AppLang;
  toggleLang: () => void;
  t: (en: string, ta: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  toggleLang: () => undefined,
  t: (en) => en,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<AppLang>('en');

  const toggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'ta' : 'en'));
  };

  const t = (en: string, ta: string) => (lang === 'ta' ? ta : en);

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
