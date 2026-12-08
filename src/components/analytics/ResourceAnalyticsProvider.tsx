"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export interface PublicResourceCounts {
  opens: number;
  downloads: number;
}

export type AnalyticsAction = "OPEN" | "DOWNLOAD";

interface ResourceAnalyticsContextValue {
  getCounts: (
    resourceId: string,
    initialCounts?: PublicResourceCounts
  ) => PublicResourceCounts;
  registerResourceIds: (
    ids: string[],
    seedCounts?: Record<string, PublicResourceCounts>
  ) => void;
  trackResourceAction: (
    resourceId: string,
    actionType: AnalyticsAction
  ) => void;
}

const ResourceAnalyticsContext =
  createContext<ResourceAnalyticsContextValue | null>(null);

function generateEventId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function ResourceAnalyticsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [countsMap, setCountsMap] = useState<
    Record<string, PublicResourceCounts>
  >({});
  const registeredIdsRef = useRef<Set<string>>(new Set());
  const pendingFetchIdsRef = useRef<Set<string>>(new Set());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushBatchFetch = useCallback(async () => {
    const batch = Array.from(pendingFetchIdsRef.current);
    pendingFetchIdsRef.current.clear();
    if (batch.length === 0) return;

    const chunkSize = 100;
    for (let i = 0; i < batch.length; i += chunkSize) {
      const slice = batch.slice(i, i + chunkSize);
      try {
        const res = await fetch(
          `/api/analytics/counts?ids=${encodeURIComponent(slice.join(","))}`,
          { cache: "no-store" }
        );
        if (!res.ok) continue;
        const data = (await res.json()) as {
          counts?: Record<string, PublicResourceCounts>;
        };
        if (data?.counts && typeof data.counts === "object") {
          setCountsMap((prev) => ({
            ...prev,
            ...data.counts,
          }));
        }
      } catch {
        // Non-blocking: UI keeps initial or existing counts
      }
    }
  }, []);

  const scheduleBatchFetch = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      void flushBatchFetch();
    }, 40);
  }, [flushBatchFetch]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const registerResourceIds = useCallback(
    (ids: string[], seedCounts?: Record<string, PublicResourceCounts>) => {
      const validIds = ids.filter(
        (id) => typeof id === "string" && id.trim().length > 0
      );
      if (validIds.length === 0) return;

      if (seedCounts && Object.keys(seedCounts).length > 0) {
        setCountsMap((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const [id, c] of Object.entries(seedCounts)) {
            if (!next[id]) {
              next[id] = c;
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      }

      let addedNew = false;
      for (const id of validIds) {
        registeredIdsRef.current.add(id);
        pendingFetchIdsRef.current.add(id);
        addedNew = true;
      }
      if (addedNew) {
        scheduleBatchFetch();
      }
    },
    [scheduleBatchFetch]
  );

  const getCounts = useCallback(
    (
      resourceId: string,
      initialCounts?: PublicResourceCounts
    ): PublicResourceCounts => {
      return countsMap[resourceId] ?? initialCounts ?? { opens: 0, downloads: 0 };
    },
    [countsMap]
  );

  const trackResourceAction = useCallback(
    (resourceId: string, actionType: AnalyticsAction) => {
      if (!resourceId) return;
      const eventId = generateEventId();

      void fetch("/api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceId, actionType, eventId }),
        keepalive: true,
      })
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json()) as {
            ok?: boolean;
            counts?: PublicResourceCounts;
          };
          if (data?.ok && data.counts) {
            setCountsMap((prev) => ({
              ...prev,
              [resourceId]: data.counts as PublicResourceCounts,
            }));
          }
        })
        .catch(() => {
          // Non-fatal: previews and downloads must continue smoothly
        });
    },
    []
  );

  const value = useMemo<ResourceAnalyticsContextValue>(
    () => ({
      getCounts,
      registerResourceIds,
      trackResourceAction,
    }),
    [getCounts, registerResourceIds, trackResourceAction]
  );

  return (
    <ResourceAnalyticsContext.Provider value={value}>
      {children}
    </ResourceAnalyticsContext.Provider>
  );
}

export function useResourceAnalytics() {
  const ctx = useContext(ResourceAnalyticsContext);
  if (!ctx) {
    return {
      getCounts: (
        _resourceId: string,
        initialCounts?: PublicResourceCounts
      ): PublicResourceCounts => initialCounts ?? { opens: 0, downloads: 0 },
      registerResourceIds: () => {},
      trackResourceAction: () => {},
    };
  }
  return ctx;
}
