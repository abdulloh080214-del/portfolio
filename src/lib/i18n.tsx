"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import { dict, type Dict, type Lang } from "./content";

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };

const LangContext = createContext<Ctx>({ lang: "uz", t: dict.uz, setLang: () => {} });

// the chosen language lives in localStorage; the server always renders Uzbek
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};
const getSnapshot = (): Lang => {
  const v = window.localStorage.getItem("lang");
  return v === "en" || v === "ru" ? v : "uz";
};
const getServerSnapshot = (): Lang => "uz";

export function LangProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    window.localStorage.setItem("lang", l);
    listeners.forEach((fn) => fn());
  }, []);

  return <LangContext.Provider value={{ lang, t: dict[lang], setLang }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
