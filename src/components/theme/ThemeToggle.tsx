"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { type ThemeMode, useTheme } from "./ThemeProvider";

const THEME_OPTIONS: {
  value: ThemeMode;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    value: "light",
    label: "Light",
    shortLabel: "Light",
    description: "Bright daylight reading theme",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    shortLabel: "Dark",
    description: "Low-glare slate reading theme",
    icon: Moon,
  },
  {
    value: "system",
    label: "System",
    shortLabel: "System",
    description: "Matches your device settings",
    icon: Monitor,
  },
];

interface ThemeToggleProps {
  variant?: "compact" | "segmented";
  onSelect?: () => void;
}

export function ThemeToggle({ variant = "compact", onSelect }: ThemeToggleProps) {
  const { theme, resolvedTheme, mounted, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (variant === "segmented") {
    return (
      <div
        role="radiogroup"
        aria-label="Color theme preference"
        className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
      >
        {THEME_OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = mounted ? theme === option.value : option.value === "system";
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                setTheme(option.value);
                onSelect?.();
              }}
              className={`min-h-[44px] flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                selected
                  ? "bg-white dark:bg-slate-900 text-brand-navy dark:text-slate-100 shadow-xs border border-slate-200/80 dark:border-slate-700"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{option.shortLabel}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const ActiveIcon = !mounted
    ? Monitor
    : theme === "system"
    ? Monitor
    : resolvedTheme === "dark"
    ? Moon
    : Sun;

  const activeLabel = !mounted
    ? "System"
    : THEME_OPTIONS.find((opt) => opt.value === theme)?.label ?? "System";

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Color theme: ${activeLabel}. Change appearance`}
        title={`Theme: ${activeLabel}`}
        data-testid="theme-selector-trigger"
        className="inline-flex items-center justify-center w-11 h-11 xl:w-10 xl:h-10 rounded-xl text-slate-600 dark:text-slate-300 hover:text-brand-navy dark:hover:text-white bg-slate-50/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700/80 border border-slate-200/90 dark:border-slate-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 shrink-0"
      >
        <ActiveIcon className="w-4 h-4 shrink-0" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Theme selection"
          className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-50"
        >
          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-700/80">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Appearance
            </p>
          </div>
          <div className="p-1 space-y-0.5">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  data-testid={`theme-option-${option.value}`}
                  onClick={() => {
                    setTheme(option.value);
                    setOpen(false);
                    onSelect?.();
                  }}
                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isSelected
                      ? "bg-blue-50 dark:bg-blue-950/60 text-brand-blue dark:text-blue-300"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold leading-tight">
                        {option.label}
                      </span>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                        {option.description}
                      </span>
                    </span>
                  </span>
                  {isSelected && <Check className="w-4 h-4 shrink-0 text-brand-blue dark:text-blue-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
