"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
    <div ref={containerRef} className="relative">
      <button
        type="button"
        title="Sync"
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-10 items-center justify-center rounded-md text-foreground-secondary transition-colors hover:bg-surface-hover hover:text-foreground"
      >
        <RefreshCw size={18} className={clsx(running && "animate-spin")} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-app border border-border bg-surface p-4 shadow-2xl">
          <button
            type="button"
            onClick={run}
            disabled={running}
            className="w-full rounded-md bg-primary py-2 font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {running ? "Syncing..." : "Sync all"}
          </button>

          {started && (
            <ul className="mt-4 flex flex-col gap-1.5">
              {steps.map((step) => (
                <li
                  key={step.endpoint}
                  title={step.error}
                  className={clsx(
                    "flex items-center gap-2 text-sm",
                    step.status === "error"
                      ? "text-danger"
                      : "text-foreground-secondary"
                  )}
                >
                  <StatusIcon status={step.status} />
                  {step.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}