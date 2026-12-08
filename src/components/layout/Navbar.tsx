"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  BookOpen,
  Wrench,
  Home,
  Info,
  ExternalLink,
  Search,
  Compass,
  GraduationCap,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const NAV_LINKS = [
  { label: "Home", href: "/", icon: Home, exact: true },
  { label: "CSE Programmes", href: "/engineering", icon: Wrench },
  { label: "Resources", href: "/resources", icon: BookOpen },
  { label: "Career Pathways", href: "/career-pathways", icon: Compass },
  { label: "Ph.D. Hub", href: "/phd", icon: GraduationCap },
  { label: "About", href: "/about", icon: Info },
];

export function Navbar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstDrawerLinkRef = useRef<HTMLAnchorElement>(null);

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isSearchActive = pathname === "/search" || pathname.startsWith("/search/");

  // Close drawer automatically on route transitions.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Close drawer automatically if resized up to desktop layout (>= 1280px).
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const desktopMq = window.matchMedia("(min-width: 1280px)");
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) setDrawerOpen(false);
    };
    desktopMq.addEventListener("change", handleViewportChange);
    return () => desktopMq.removeEventListener("change", handleViewportChange);
  }, []);

  // Lock background scroll, handle Escape key, and manage focus while drawer is open.
  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      firstDrawerLinkRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs safe-area-top">
      <div className="site-container max-sm:px-3 min-[375px]:max-sm:px-4">
        <div className="flex items-center justify-between gap-2 xl:gap-3 h-16">
          {/* Logo & Brand (Protected from flex compression at all widths) */}
          <Link
            href="/"
            className="flex items-center gap-1.5 min-[375px]:gap-2.5 sm:gap-3 group shrink-0 whitespace-nowrap min-h-[44px] py-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Image
              src="/images/invertis-learn-logo.png"
              alt="Invertis Learn Logo"
              width={48}
              height={48}
              priority
              className="w-7 h-7 min-[375px]:w-8 min-[375px]:h-8 sm:w-10 sm:h-10 xl:w-9 xl:h-9 2xl:w-10 2xl:h-10 rounded-full aspect-square object-contain shrink-0 transition-transform group-hover:scale-105 dark:ring-1 dark:ring-white/15"
            />
            <div className="shrink-0">
              <div className="flex items-center gap-1 sm:gap-1.5 leading-none">
                <span className="font-heading text-[15px] min-[375px]:text-lg sm:text-xl xl:text-lg 2xl:text-xl font-bold tracking-tight text-brand-navy dark:text-slate-100 whitespace-nowrap">
                  INVERTIS
                </span>
                <span className="font-heading text-[15px] min-[375px]:text-lg sm:text-xl xl:text-lg 2xl:text-xl font-extrabold text-brand-blue dark:text-blue-400 whitespace-nowrap">
                  LEARN
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap hidden min-[375px]:block leading-tight mt-0.5">
                Academic Companion
              </p>
            </div>
          </Link>

          {/* Desktop Navigation (>= 1280px only — avoids tablet overlap cleanly) */}
          <nav
            aria-label="Main navigation"
            className="hidden xl:flex items-center gap-0.5 2xl:gap-1.5 shrink-0"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href, link.exact);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-2 2xl:px-3.5 py-2 rounded-lg text-[13px] 2xl:text-sm font-semibold whitespace-nowrap shrink-0 transition ${
                    active
                      ? "bg-blue-50 dark:bg-blue-950/60 text-brand-blue dark:text-blue-300 border border-blue-200 dark:border-blue-800/80"
                      : "text-slate-700 dark:text-slate-300 hover:text-brand-navy dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Unified Action Cluster (Single Search trigger, Single Theme selector, ERP & Mobile/Tablet Menu) */}
          <div className="flex items-center gap-1 min-[375px]:gap-1.5 md:gap-2 shrink-0">
            <Link
              href="/search"
              className={`inline-flex items-center justify-center md:gap-1.5 w-11 h-11 md:w-auto md:h-10 md:px-3 py-2 rounded-xl text-xs font-semibold transition border shrink-0 whitespace-nowrap ${
                isSearchActive
                  ? "bg-blue-50 dark:bg-blue-950/60 text-brand-blue dark:text-blue-300 border-blue-200 dark:border-blue-800 shadow-xs"
                  : "text-slate-700 dark:text-slate-200 hover:text-brand-navy dark:hover:text-white bg-slate-50/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-slate-200/90 dark:border-slate-700"
              }`}
              title="Search subjects by code or title"
              aria-label="Search academic subjects"
              aria-current={isSearchActive ? "page" : undefined}
            >
              <Search
                className={`w-4 h-4 shrink-0 ${
                  isSearchActive ? "text-brand-blue dark:text-blue-400" : "text-slate-600 dark:text-slate-300"
                }`}
              />
              <span className="hidden md:inline">Search</span>
            </Link>

            <ThemeToggle variant="compact" />

            <a
              href="https://erp.invertisuniversity.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 h-10 px-2.5 2xl:px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700/80 shadow-xs transition group shrink-0 whitespace-nowrap"
              title="Official Invertis University ERP (Attendance, Marks, Fees)"
            >
              <span>University ERP</span>
              <ExternalLink className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="xl:hidden inline-flex items-center justify-center gap-1.5 min-w-[44px] h-11 md:h-10 px-2.5 rounded-xl text-slate-700 dark:text-slate-200 hover:text-brand-navy dark:hover:text-white bg-slate-50/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700/80 border border-slate-200/90 dark:border-slate-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 shrink-0"
              aria-label={drawerOpen ? "Close navigation menu" : "Toggle navigation menu"}
              aria-expanded={drawerOpen}
              aria-controls="responsive-nav-drawer"
            >
              {drawerOpen ? (
                <X className="w-5 h-5 shrink-0" />
              ) : (
                <Menu className="w-5 h-5 shrink-0" />
              )}
              <span className="hidden sm:inline text-xs font-semibold">Menu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tablet & Mobile Navigation Drawer (< 1280px) */}
      {drawerOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
            className="xl:hidden fixed inset-x-0 top-16 bottom-0 bg-slate-900/40 dark:bg-slate-950/70 backdrop-blur-[2px] z-40"
          />
          <div
            id="responsive-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation menu"
            className="xl:hidden relative z-50 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 pt-3 pb-6 shadow-xl max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <div className="site-container px-0 grid grid-cols-1 md:grid-cols-2 gap-2">
              {NAV_LINKS.map((link, index) => {
                const active = isActive(link.href, link.exact);
                return (
                  <Link
                    key={link.href}
                    ref={index === 0 ? firstDrawerLinkRef : undefined}
                    href={link.href}
                    onClick={() => setDrawerOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold min-h-[44px] transition ${
                      active
                        ? "bg-blue-50 dark:bg-blue-950/60 text-brand-blue dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                        : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent"
                    }`}
                  >
                    <link.icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-brand-blue dark:text-blue-400" : "text-slate-500 dark:text-slate-400"
                      }`}
                    />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 md:hidden">
              <a
                href="https://erp.invertisuniversity.ac.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700/80 min-h-[44px]"
              >
                <span>Official University ERP</span>
                <ExternalLink className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              </a>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 px-1">
                Official university portal for attendance, exam results, and fee receipts.
              </p>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
