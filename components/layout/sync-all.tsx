"use client";

import { Check, Circle, Loader2, RefreshCw, X } from "lucide-react";
import clsx from "clsx";
import { SyncStatus, useSyncAll } from "./use-sync-all";

function StatusIcon({ status }: { status: SyncStatus }) {
  if (status === "running") {
    return <Loader2 size={16} className="animate-spin text-zinc-300" />;
  }

  if (status === "success") {
    return <Check size={16} className="text-emerald-500" />;
  }

  if (status === "error") {
    return <X size={16} className="text-red-500" />;
  }

  return <Circle size={16} className="text-zinc-600" />;
}

export default function SyncAll() {
  const { steps, running, run } = useSyncAll();

  const started = steps.some((step) => step.status !== "pending");

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={run}
        disabled={running}
        className={clsx(
          "flex items-center gap-3 rounded-lg px-4 py-3 transition",
          running
            ? "cursor-not-allowed bg-surface text-foreground-secondary"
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
                step.status === "error" ? "text-red-400" : "text-foreground-secondary"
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