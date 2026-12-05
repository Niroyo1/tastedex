"use client";

import { useCallback, useState } from "react";
import { Check, Circle, Loader2, RefreshCw, X } from "lucide-react";
import clsx from "clsx";

type SyncStatus = "pending" | "running" | "success" | "error";

interface SyncStep {
  name: string;
  endpoint: string;
  status: SyncStatus;
  error?: string;
}

const SYNC_ENDPOINTS = [
  { name: "Steam", endpoint: "/api/sync/steam" },
  { name: "Books", endpoint: "/api/sync/books" },
  { name: "Manga", endpoint: "/api/sync/manga" },
  { name: "Music", endpoint: "/api/sync/music" },
  { name: "IMDB", endpoint: "/api/sync/imdb" },
  { name: "TMDB", endpoint: "/api/sync/tmdb" },
  { name: "Share with users", endpoint: "/api/sync/rows" },
];

const createSteps = (): SyncStep[] =>
  SYNC_ENDPOINTS.map((step) => ({
    ...step,
    status: "pending",
  }));

function StatusIcon({ status }: { status: SyncStatus }) {
  if (status === "running") {
    return <Loader2 size={16} className="animate-spin text-foreground-secondary" />;
  }

  if (status === "success") {
    return <Check size={16} className="text-success" />;
  }

  if (status === "error") {
    return <X size={16} className="text-danger" />;
  }

  return <Circle size={16} className="text-foreground-secondary/50" />;
}

export default function SyncAll() {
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

  const started = steps.some((step) => step.status !== "pending");

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={run}
        disabled={running}
        className={clsx(
          "flex items-center gap-3 rounded-app px-4 py-3 transition",
          running
            ? "cursor-not-allowed bg-surface text-foreground-secondary/60"
            : "text-foreground-secondary hover:bg-surface hover:text-foreground"
        )}
      >
        <RefreshCw size={20} className={clsx(running && "animate-spin")} />
        {running ? "Syncing..." : "Sync all"}
      </button>

      {started && (
        <ul className="flex flex-col gap-1 px-4">
          {steps.map((step) => (
            <li
              key={step.endpoint}
              title={step.error}
              className={clsx(
                "flex items-center gap-2 text-sm",
                step.status === "error" ? "text-danger" : "text-foreground-secondary"
              )}
            >
              <StatusIcon status={step.status} />
              {step.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}