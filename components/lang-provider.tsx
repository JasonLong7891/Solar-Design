"use client";
import { createContext, useContext, useMemo } from "react";
import { makeT, type Lang } from "@/lib/i18n";

const Ctx = createContext<Lang>("en");
export const LangProvider = ({ lang, children }: { lang: Lang; children: React.ReactNode }) => <Ctx value={lang}>{children}</Ctx>;
/** t("English", "اردو") inside client components. */
export function useT() { const lang = useContext(Ctx); return useMemo(() => makeT(lang), [lang]); }
