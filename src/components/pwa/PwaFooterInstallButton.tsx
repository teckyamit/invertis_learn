"use client";

import React from "react";
import { Download } from "lucide-react";
import { usePwaInstall } from "./PwaInstallProvider";

export function PwaFooterInstallButton() {
  const { mounted, isStandalone, isInstalled, requestInstall } = usePwaInstall();

  if (!mounted || isStandalone || isInstalled) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => void requestInstall()}
      data-testid="pwa-footer-install-link"
      className="inline-flex items-center gap-1.5 text-blue-300 hover:text-white py-1 min-h-[36px] text-xs font-medium rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition cursor-pointer"
    >
      <Download className="w-3.5 h-3.5 shrink-0" />
      <span>Install Invertis Learn</span>
    </button>
  );
}
