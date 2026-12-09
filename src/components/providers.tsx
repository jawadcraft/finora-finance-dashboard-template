"use client";

import { useEffect } from "react";
import { useFinanceStore } from "@/store/finance-store";
import { Toaster } from "@/components/ui/toaster";

export function Providers({ children }: { children: React.ReactNode }) {
  const theme = useFinanceStore((state) => state.preferences.theme);
  const reduceMotion = useFinanceStore((state) => state.preferences.reduceMotion);

  useEffect(() => {
    void useFinanceStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    apply();
    if (theme === "system") {
      media.addEventListener("change", apply);
      return () => media.removeEventListener("change", apply);
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reduceMotion);
  }, [reduceMotion]);

  return (
    <>
      {children}
      <Toaster />
    </>
  );
}
