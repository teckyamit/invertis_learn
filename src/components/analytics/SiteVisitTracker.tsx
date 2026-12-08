"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

function createVisitEventId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `visit-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function SiteVisitTracker() {
  const pathname = usePathname();
  const recordedPathsRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) {
      return;
    }

    // Preserve one eventId per visited path in this tab lifecycle so StrictMode / rerenders never double-post
    let eventId = recordedPathsRef.current.get(pathname);
    if (!eventId) {
      eventId = createVisitEventId();
      recordedPathsRef.current.set(pathname, eventId);
    }

    void fetch("/api/analytics/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, path: pathname }),
      keepalive: true,
    }).catch(() => {
      // Analytics errors must never disrupt public browsing
    });
  }, [pathname]);

  return null;
}
