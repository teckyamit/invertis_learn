import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Home, Compass, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4">
      <div className="max-w-md w-full text-center space-y-6 bg-white dark:bg-slate-800 p-8 sm:p-10 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="w-16 h-16 mx-auto flex items-center justify-center">
          <Image
            src="/images/invertis-learn-logo.png"
            alt="Invertis Learn Logo"
            width={64}
            height={64}
            priority
            className="w-16 h-16 rounded-full dark:ring-1 dark:ring-white/15 aspect-square object-contain"
          />
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/55 px-2.5 py-1 rounded-full border border-rose-200 dark:border-rose-800/70">
            Error 404 • Resource Not Found
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-brand-navy dark:text-slate-100 tracking-tight">
            Page Not Found
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            The requested course, subject, or academic resource could not be found or may have been relocated.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-navy dark:bg-blue-600 text-white text-xs font-bold hover:bg-slate-900 dark:hover:bg-blue-500 transition shadow-xs"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <Link
            href="/search"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800/70 transition"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Subjects</span>
          </Link>
          <Link
            href="/engineering"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 transition"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Catalog</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

