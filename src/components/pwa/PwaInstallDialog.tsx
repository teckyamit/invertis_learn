"use client";

import React from "react";
import Image from "next/image";
import {
  Download,
  ExternalLink,
  Info,
  MonitorDown,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { type InstallScenario } from "@/lib/pwa/platform";
import { usePwaInstall } from "./PwaInstallProvider";

interface InstructionStep {
  text: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface InstructionContent {
  badge: string;
  title: string;
  subtitle: string;
  steps: InstructionStep[];
  note: string;
}

function getInstructionsForScenario(
  scenario: InstallScenario,
  inAppSource: string | null
): InstructionContent {
  switch (scenario) {
    case "in-app":
      return {
        badge: "External Browser Required",
        title: "Open Invertis Learn in Your Main Browser",
        subtitle: inAppSource
          ? `You are viewing this page inside ${inAppSource}. App installation works from Safari on iPhone/iPad or Chrome/Edge on Android and desktop.`
          : "You are viewing this page inside an embedded in-app browser that blocks app installation.",
        steps: [
          {
            icon: MoreVertical,
            text: "Tap the menu button (three dots, compass, or Share icon) inside this viewer.",
          },
          {
            icon: ExternalLink,
            text: "Select Open in Safari (iOS) or Open in Chrome / Open in External Browser (Android).",
          },
          {
            icon: Download,
            text: "Once opened in Safari or Chrome, tap Install Invertis Learn to add it cleanly.",
          },
        ],
        note: "Opening in Safari or Chrome ensures full standalone window support and home screen shortcuts.",
      };

    case "ios-safari":
    case "ios-alt":
      return {
        badge: "iPhone & iPad Instructions",
        title: "Add Invertis Learn to Your Home Screen",
        subtitle:
          scenario === "ios-alt"
            ? "iOS requires adding web apps via the system Share menu (Safari offers the most reliable experience on iPhone and iPad)."
            : "Safari on iOS and iPadOS installs web apps manually through the Share menu rather than a popup prompt.",
        steps: [
          {
            icon: Smartphone,
            text: "Open Invertis Learn in Safari or another supported browser.",
          },
          {
            icon: Share,
            text: "Tap the Share button or open the appropriate browser menu.",
          },
          {
            icon: PlusSquare,
            text: "Select Add to Home Screen.",
          },
          {
            icon: MonitorDown,
            text: "Enable Open as Web App if that option is available.",
          },
          {
            icon: Download,
            text: "Tap Add.",
          },
        ],
        note: "Clicking Install App on iPhone or iPad opens these steps because iOS does not allow websites to trigger installation automatically.",
      };

    case "android-manual":
      return {
        badge: "Android Installation",
        title: "Install Invertis Learn on Android",
        subtitle:
          "Your browser did not expose an automatic install prompt in this view. Follow these steps to install Invertis Learn:",
        steps: [
          {
            icon: Smartphone,
            text: "Open Invertis Learn in Google Chrome (or Samsung Internet / Microsoft Edge).",
          },
          {
            icon: MoreVertical,
            text: "Tap the three-dot menu in the browser toolbar.",
          },
          {
            icon: PlusSquare,
            text: "Select Install App or Add to Home Screen.",
          },
          {
            icon: Download,
            text: "Confirm installation.",
          },
        ],
        note: "No external APK download or Play Store visit is needed.",
      };

    case "macos-safari":
      return {
        badge: "macOS Safari",
        title: "Add Invertis Learn to Your Mac Dock",
        subtitle:
          "Safari on macOS Sonoma (or newer) installs web apps directly to your Dock using the native menu:",
        steps: [
          {
            icon: Share,
            text: "Click the Share button in the Safari toolbar (or open File from the top menu bar).",
          },
          {
            icon: PlusSquare,
            text: "Choose Add to Dock...",
          },
          {
            icon: Download,
            text: "Confirm the name Invertis Learn and click Add.",
          },
        ],
        note: "Once added, Invertis Learn launches in its own focused window directly from your Dock or Spotlight.",
      };

    case "chromium-desktop":
      return {
        badge: "Desktop App Installation",
        title: "Install Invertis Learn on Desktop",
        subtitle:
          "Chrome and Microsoft Edge support installing Invertis Learn as a standalone desktop window:",
        steps: [
          {
            icon: MonitorDown,
            text: "Look for the Install app icon on the right side of the browser address bar.",
          },
          {
            icon: MoreVertical,
            text: "Or open the browser three-dot menu and select Cast, save, and share -> Install Invertis Learn (in Edge: Apps -> Install this site as an app).",
          },
          {
            icon: Download,
            text: "Click Install to add Invertis Learn to your desktop or Applications launcher.",
          },
        ],
        note: "Your existing theme preference and session behavior work identically in the installed desktop window.",
      };

    case "unsupported-browser":
    default:
      return {
        badge: "Browser Compatibility Notice",
        title: "Install Using a Supported Browser",
        subtitle:
          "This browser does not support native desktop web app installation prompts directly from this page.",
        steps: [
          {
            icon: ExternalLink,
            text: "Open Invertis Learn in Google Chrome or Microsoft Edge on Windows, Linux, Android, or macOS (or Safari on macOS / iOS).",
          },
          {
            icon: Download,
            text: "Use the browser Install icon or menu option to install Invertis Learn cleanly as a standalone app.",
          },
        ],
        note: "All study materials, syllabi, PYQs, and downloads continue working normally inside your current browser.",
      };
  }
}

export function PwaInstallDialog() {
  const { isDialogOpen, closeDialog, environment } = usePwaInstall();

  if (!isDialogOpen) {
    return null;
  }

  const content = getInstructionsForScenario(environment.scenario, environment.inAppSource);

  return (
    <Modal onClose={closeDialog} label="Install Invertis Learn instructions">
      <div
        data-testid="pwa-install-dialog"
        className="w-full max-w-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-5 sm:p-6 text-left relative"
      >
        <button
          type="button"
          onClick={closeDialog}
          aria-label="Close installation instructions"
          data-testid="pwa-dialog-close-x"
          className="absolute top-3.5 right-3.5 inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-3.5 pr-11">
          <Image
            src="/images/invertis-learn-logo.png"
            alt="Invertis Learn Logo"
            width={48}
            height={48}
            className="w-11 h-11 rounded-full object-contain shrink-0 dark:ring-1 dark:ring-white/15"
          />
          <div className="min-w-0">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950/60 text-brand-blue dark:text-blue-300 border border-blue-200 dark:border-blue-800/70">
              {content.badge}
            </span>
            <h2 className="font-heading text-lg sm:text-xl font-bold text-brand-navy dark:text-slate-100 mt-1.5 leading-snug">
              {content.title}
            </h2>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
          {content.subtitle}
        </p>

        <ol className="mt-4 space-y-2.5">
          {content.steps.map((step, index) => {
            const StepIcon = step.icon;
            return (
              <li
                key={index}
                className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80"
              >
                <span className="w-7 h-7 rounded-lg bg-brand-blue/10 dark:bg-blue-950/80 text-brand-blue dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/70 flex items-center justify-center text-xs font-bold shrink-0">
                  {index + 1}
                </span>
                <div className="flex items-start gap-2 min-w-0 pt-0.5">
                  <StepIcon className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-snug">
                    {step.text}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
          <Info className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{content.note}</p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={closeDialog}
            data-testid="pwa-dialog-got-it"
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-brand-navy dark:bg-blue-600 hover:bg-slate-900 dark:hover:bg-blue-500 text-white text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </Modal>
  );
}
