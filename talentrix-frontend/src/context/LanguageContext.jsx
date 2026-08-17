import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const LanguageContext = createContext({
  language: "English",
  setLanguage: () => {},
});

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      return localStorage.getItem("talentrix_language") || "English";
    } catch {
      return "English";
    }
  });

  const setLanguage = (nextLanguage) => {
    const normalized =
      nextLanguage === "French" ? "French" : "English";

    try {
      localStorage.setItem(
        "talentrix_language",
        normalized
      );
    } catch {
      // Ignore localStorage errors
    }

    setLanguageState(normalized);
  };

  useEffect(() => {
    document.documentElement.lang =
      language === "French" ? "fr" : "en";
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
    }),
    [language]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}