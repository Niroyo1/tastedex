"use client";

import { useCallback, useState } from "react";

export type SyncStatus = "pending" | "running" | "success" | "error";

export interface SyncStep {
  name: string;
  endpoint: string;
  status: SyncStatus;
  error?: string;
}

const SYNC_ENDPOINTS = [
  { name: "Steam", endpoint: "/api/steam/sync" },
  { name: "Books", endpoint: "/api/books/sync" },
  { name: "Manga", endpoint: "/api/manga/sync" },
  { name: "Music", endpoint: "/api/music/sync" },
  { name: "IMDB", endpoint: "/api/imdb/sync" },
  { name: "TMDB", endpoint: "/api/tmdb/sync" },
  { name: "Share with users", endpoint: "/api/rows/sync" }
];

const createSteps = (): SyncStep[] =>
  SYNC_ENDPOINTS.map((step) => ({
    ...step,
    status: "pending",
  }));

export function useSyncAll() {
  const [steps, setSteps] = useState<SyncStep[]>(createSteps);
  const [running, setRunning] = useState(false);

  const run = useCallback(async () => {
    const update = (index: number, patch: Partial<SyncStep>) => {
      setSteps((prev) =>
        prev.map((step, i) => (i === index ? { ...step, ...patch } : step))
      );
    };

    setRunning(true);
    setSteps(createSteps());

    for (let i = 0; i < SYNC_ENDPOINTS.length; i++) {
      update(i, { status: "running" });

      try {
        const response = await fetch(SYNC_ENDPOINTS[i].endpoint, {
          method: "POST",
        });

        if (!response.ok) {
          let message = `HTTP ${response.status}`;

          try {
            const body = await response.json();
            if (body?.error) message = body.error;
          } catch {}

          throw new Error(message);
        }

        update(i, { status: "success" });

      } catch (error) {
        update(i, {
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    setRunning(false);
  }, []);

  return { steps, running, run };
}