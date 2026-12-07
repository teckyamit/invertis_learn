"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "invertis_learn_theme_v1";

/** Blocking pre-paint script injected in `<head>` to avoid flash of wrong theme. */
export const THEME_INIT_SCRIPT = `(function(){try{var k="${THEME_STORAGE_KEY}";var m=localStorage.getItem(k);if(m!=="light"&&m!=="dark"&&m!=="system")m="system";var isDark=m==="dark"||(m==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;if(isDark){r.classList.add("dark");r.dataset.theme="dark";r.style.colorScheme="dark";}else{r.classList.remove("dark");r.dataset.theme="light";r.style.colorScheme="light";}r.dataset.themeMode=m;}catch(e){}})();`;

interface ThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  mounted: boolean;
  setTheme: (next: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

function getSystemPreference(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidThemeMode(raw) ? raw : "system";
  } catch {
    return "system";
  }
}

function applyThemeToDom(mode: ThemeMode): ResolvedTheme {
  const resolved: ResolvedTheme = mode === "system" ? getSystemPreference() : mode;
  if (typeof document !== "undefined") {
    const root = document.documentElement;
    if (resolved === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.dataset.theme = resolved;
    root.dataset.themeMode = mode;
    root.style.colorScheme = resolved;
  }
  return resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const [mounted, setMounted] = useState(false);

  // Sync initial React state with whatever the synchronous pre-paint script applied.
  useEffect(() => {
    const initialMode = readStoredTheme();
    const resolved = applyThemeToDom(initialMode);
    setThemeState(initialMode);
    setResolvedTheme(resolved);
    setMounted(true);
  }, []);

  // Listen to OS/browser preference changes when in "system" mode.
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleSystemChange = () => {
      if (theme === "system") {
        setResolvedTheme(applyThemeToDom("system"));
      }
    };

    mediaQuery.addEventListener("change", handleSystemChange);
    return () => mediaQuery.removeEventListener("change", handleSystemChange);
  }, [theme]);

  // Synchronize across open tabs/windows.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      const nextMode: ThemeMode = isValidThemeMode(event.newValue) ? event.newValue : "system";
      setThemeState(nextMode);
      setResolvedTheme(applyThemeToDom(nextMode));
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    const safeNext: ThemeMode = isValidThemeMode(next) ? next : "system";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, safeNext);
    } catch {
      // Continue gracefully if storage is restricted
    }
    setThemeState(safeNext);
    setResolvedTheme(applyThemeToDom(safeNext));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, mounted, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
