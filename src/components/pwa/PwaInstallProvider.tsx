"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  detectPwaEnvironment,
  isStandaloneDisplayMode,
  type PwaEnvironment,
} from "@/lib/pwa/platform";

export const PWA_BANNER_DISMISSED_KEY = "invertis_learn_pwa_banner_dismissed_v1";

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

interface PwaInstallContextValue {
  mounted: boolean;
  environment: PwaEnvironment;
  isStandalone: boolean;
  isInstalled: boolean;
  canPromptNatively: boolean;
  isBannerDismissed: boolean;
  isDialogOpen: boolean;
  lastOutcome: "accepted" | "dismissed" | null;
  dismissBanner: () => void;
  resetBannerDismissal: () => void;
  openDialog: () => void;
  closeDialog: () => void;
  requestInstall: () => Promise<void>;
}

const DEFAULT_ENVIRONMENT: PwaEnvironment = {
  isStandalone: false,
  isInAppBrowser: false,
  inAppSource: null,
  deviceCategory: "desktop",
  platform: "other",
  browser: "other",
  scenario: "chromium-desktop",
};

const PwaInstallContext = createContext<PwaInstallContextValue | undefined>(undefined);

function readDismissedStorage(): boolean {
  try {
    return window.localStorage.getItem(PWA_BANNER_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function writeDismissedStorage(dismissed: boolean): void {
  try {
    if (dismissed) {
      window.localStorage.setItem(PWA_BANNER_DISMISSED_KEY, "1");
    } else {
      window.localStorage.removeItem(PWA_BANNER_DISMISSED_KEY);
    }
  } catch {
    // Gracefully fall back to in-memory state when browser storage is restricted
  }
}

export function PwaInstallProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [environment, setEnvironment] = useState<PwaEnvironment>(DEFAULT_ENVIRONMENT);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isBannerDismissed, setIsBannerDismissed] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [lastOutcome, setLastOutcome] = useState<"accepted" | "dismissed" | null>(null);

  useEffect(() => {
    const detected = detectPwaEnvironment();
    setEnvironment(detected);
    setIsInstalled(detected.isStandalone);
    setIsBannerDismissed(readDismissedStorage());
    setMounted(true);

    // Register production service worker cleanly without interfering with navigation
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((registration) => {
          registration.update().catch(() => {
            // Non-blocking background update check
          });
        })
        .catch(() => {
          // Graceful degradation when SW registration is blocked by browser privacy policy
        });
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      if (isStandaloneDisplayMode()) return;
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      setIsDialogOpen(false);
      setLastOutcome("accepted");
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === PWA_BANNER_DISMISSED_KEY) {
        setIsBannerDismissed(event.newValue === "1");
      }
    };

    const mqlStandalone =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(display-mode: standalone)")
        : null;

    const handleDisplayModeChange = () => {
      const updated = detectPwaEnvironment();
      setEnvironment(updated);
      if (updated.isStandalone) {
        setIsInstalled(true);
        setIsDialogOpen(false);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("storage", handleStorage);
    mqlStandalone?.addEventListener("change", handleDisplayModeChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("storage", handleStorage);
      mqlStandalone?.removeEventListener("change", handleDisplayModeChange);
    };
  }, []);

  const dismissBanner = useCallback(() => {
    writeDismissedStorage(true);
    setIsBannerDismissed(true);
  }, []);

  const resetBannerDismissal = useCallback(() => {
    writeDismissedStorage(false);
    setIsBannerDismissed(false);
  }, []);

  const openDialog = useCallback(() => setIsDialogOpen(true), []);
  const closeDialog = useCallback(() => setIsDialogOpen(false), []);

  const requestInstall = useCallback(async () => {
    if (isStandaloneDisplayMode()) {
      setEnvironment((prev) => ({ ...prev, isStandalone: true }));
      setIsInstalled(true);
      return;
    }

    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        setLastOutcome(choice.outcome);
        setDeferredPrompt(null);
        // If user accepted, wait for browser appinstalled event (do not fabricate installation).
        // If dismissed, leave footer option active without forcing an error state.
        return;
      } catch {
        setDeferredPrompt(null);
      }
    }

    setIsDialogOpen(true);
  }, [deferredPrompt]);

  return (
    <PwaInstallContext.Provider
      value={{
        mounted,
        environment,
        isStandalone: environment.isStandalone,
        isInstalled,
        canPromptNatively: deferredPrompt !== null,
        isBannerDismissed,
        isDialogOpen,
        lastOutcome,
        dismissBanner,
        resetBannerDismissal,
        openDialog,
        closeDialog,
        requestInstall,
      }}
    >
      {children}
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall(): PwaInstallContextValue {
  const context = useContext(PwaInstallContext);
  if (!context) {
    throw new Error("usePwaInstall must be used within a PwaInstallProvider");
  }
  return context;
}
