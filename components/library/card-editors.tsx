"use client";

import { useState } from "react";
import Modal from "@/components/ui/modal";
import { grades } from "@/lib/constants/grades";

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