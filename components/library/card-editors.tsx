"use client";

import { ReactNode, useEffect, useState } from "react";
import { X } from "lucide-react";
import { grades } from "@/lib/constants";
import { parsePosterUrl } from "@/lib/validation";

interface ModalProps {
  eyebrow: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

function Modal({ eyebrow, title, onClose, children }: ModalProps) {
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKey);

    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-app border border-border bg-surface p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-foreground-secondary">{eyebrow}</p>

            <h2 className="mt-1 font-display-narrow text-3xl leading-none">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md text-foreground-secondary hover:bg-surface-hover hover:text-foreground"
          >
            <X size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

interface GradeEditorProps {
  title: string;
  selected: string | null;
  pending: boolean;
  onSelect: (grade: string | null) => void;
  onClose: () => void;
}

export function GradeEditor({
  title,
  selected,
  pending,
  onSelect,
  onClose,
}: GradeEditorProps) {
  return (
    <Modal eyebrow="Your rating" title={title} onClose={onClose}>
      <div className="grid grid-cols-3 gap-3">
        {grades.map((grade) => (
          <button
            key={grade.label}
            type="button"
            disabled={pending}
            onClick={() => onSelect(grade.label)}
            className={`flex h-20 flex-col items-center justify-center rounded-app border transition-all ${
              selected === grade.label
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-background hover:border-primary/50 hover:bg-surface-hover"
            }`}
          >
            <span className="font-display-wide text-2xl">{grade.label}</span>

            <span className="mt-1 text-xs text-foreground-secondary">
              {grade.min}–{grade.max}
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={pending}
        onClick={() => onSelect(null)}
        className="mt-4 w-full rounded-md border border-border py-2 text-sm text-foreground-secondary transition-colors hover:bg-background hover:text-foreground"
      >
        Remove rating
      </button>
    </Modal>
  );
}

interface CountryEditorProps {
  title: string;
  initial: string;
  pending: boolean;
  onSave: (value: string) => void;
  onClose: () => void;
}

export function CountryEditor({
  title,
  initial,
  pending,
  onSave,
  onClose,
}: CountryEditorProps) {
  const [value, setValue] = useState(initial);

  const valid = value === "" || /^[A-Z]{2}$/.test(value);

  function save() {
    if (valid) onSave(value);
  }

  return (
    <Modal eyebrow="Country" title={title} onClose={onClose}>
      <input
        autoFocus
        type="text"
        maxLength={2}
        value={value}
        onChange={(event) =>
          setValue(event.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase())
        }
        onKeyDown={(event) => {
          if (event.key === "Enter") save();
        }}
        placeholder="US"
        className="w-full rounded-md border border-border bg-background px-4 py-3 text-center text-2xl font-bold uppercase outline-none transition-colors focus:border-primary"
      />

      <p className="mt-2 text-center text-xs text-foreground-secondary">
        ISO 3166-1 alpha-2
      </p>

      <button
        type="button"
        disabled={pending || !valid}
        onClick={save}
        className="mt-4 w-full rounded-md bg-primary py-3 font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Save country
      </button>

      <button
        type="button"
        disabled={pending}
        onClick={() => onSave("")}
        className="mt-2 w-full rounded-md border border-border py-2 text-sm text-foreground-secondary transition-colors hover:bg-background hover:text-foreground"
      >
        Remove country
      </button>
    </Modal>
  );
}

interface PosterEditorProps {
  title: string;
  initial: string | null;
  error: string | null;
  pending: boolean;
  onSave: (url: string | null) => void;
  onClose: () => void;
}

export function PosterEditor({
  title,
  initial,
  error,
  pending,
  onSave,
  onClose,
}: PosterEditorProps) {
  const [value, setValue] = useState(initial ?? "");

  const url = value.trim();
  const parsed = url ? parsePosterUrl(url) : null;
  const valid = parsed?.ok === true;

  return (
    <Modal eyebrow="Poster" title={title} onClose={onClose}>
      <input
        autoFocus
        type="url"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && valid) onSave(url);
        }}
        placeholder="https://..."
        className="w-full rounded-md border border-border bg-background px-4 py-3 outline-none transition-colors focus:border-primary"
      />

      <p className="mt-2 text-xs text-foreground-secondary">
        Paste a Google Drive share link (set to &quot;Anyone with the link&quot;)
        or a direct image link from an allowed site.
      </p>

      {parsed && !parsed.ok && (
        <p className="mt-2 text-sm text-danger">{parsed.error}</p>
      )}

      {error && <p className="mt-2 text-sm text-danger">{error}</p>}

      {parsed?.ok && (
        <div className="mt-4 flex justify-center">
          <img
            src={parsed.url}
            alt=""
            referrerPolicy="no-referrer"
            className="max-h-48 rounded-md border border-border object-contain"
          />
        </div>
      )}

      <button
        type="button"
        disabled={pending || !valid}
        onClick={() => onSave(url)}
        className="mt-4 w-full rounded-md bg-primary py-3 font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Save poster
      </button>

      <button
        type="button"
        disabled={pending}
        onClick={() => onSave(null)}
        className="mt-2 w-full rounded-md border border-border py-2 text-sm text-foreground-secondary transition-colors hover:bg-background hover:text-foreground"
      >
        Use default poster
      </button>
    </Modal>
  );
}