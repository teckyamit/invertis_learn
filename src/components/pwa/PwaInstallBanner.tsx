"use client";

import React from "react";
import Image from "next/image";
import { CheckCircle2, Download, X } from "lucide-react";
import { usePwaInstall } from "./PwaInstallProvider";

export function PwaInstallBanner() {
  const {
    mounted,
    environment,
    isStandalone,
    isInstalled,
    isBannerDismissed,
    lastOutcome,
    dismissBanner,
    requestInstall,
  } = usePwaInstall();

  if (!mounted || isStandalone) {
    return null;
  }

  // Show a non-intrusive installed confirmation immediately after browser appinstalled event
  if (isInstalled && lastOutcome === "accepted" && !isBannerDismissed) {
    return (
      <section
        aria-label="Invertis Learn application installed"
        data-testid="pwa-installed-confirmation"
        className="w-full border-t border-slate-200/80 dark:border-slate-800 bg-emerald-50/60 dark:bg-emerald-950/30"
      >
        <div className="site-container py-4">
          <div className="relative bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800/70 rounded-xl shadow-xs p-4 pr-12 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h2 className="font-heading text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                Invertis Learn Installed
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                You can now launch Invertis Learn directly from your device&apos;s app launcher or home screen.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss installation confirmation"
              className="absolute top-2.5 right-2.5 inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (isInstalled || isBannerDismissed) {
    return null;
  }

  const descriptionText =
    environment.deviceCategory === "desktop"
      ? "Access your notes and study materials directly from your desktop."
      : "Access your notes and study materials directly from your home screen.";

  return (
    <section
      aria-label="Install Invertis Learn application"
      data-testid="pwa-install-banner"
      className="w-full border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50"
    >
      <div className="site-container py-5 sm:py-6">
        <div className="relative bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xs p-4 sm:p-5 pr-14 md:pr-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:pr-12">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <Image
                src="/images/invertis-learn-logo.png"
                alt="Invertis Learn Logo"
                width={48}
                height={48}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-contain shrink-0 dark:ring-1 dark:ring-white/15"
              />
              <div className="min-w-0">
                <h2 className="font-heading text-base sm:text-lg font-bold text-brand-navy dark:text-slate-100 tracking-tight leading-snug">
                  Install Invertis Learn
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  {descriptionText}
                </p>
              </div>
            </div>

            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => void requestInstall()}
                data-testid="pwa-banner-install-button"
                className="w-full md:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold shadow-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Install App</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Close installation banner"
            title="Dismiss installation banner"
            data-testid="pwa-banner-close-button"
            className="absolute top-2.5 right-2.5 md:top-1/2 md:-translate-y-1/2 md:right-3 inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
          >
            <X className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
