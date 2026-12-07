"use client";

import { useEffect, useState, useTransition } from "react";
import clsx from "clsx";
import { Check, Copy } from "lucide-react";
import { updateProfile, type ProfileResult } from "@/lib/actions/profile";

interface Props {
  initial: {
    handle: string | null;
    displayName: string | null;
    bio: string | null;
    isPublic: boolean;
    showAvatar: boolean;
  };
}

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  hint: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start gap-4 rounded-app border border-border bg-surface p-4 text-left transition-colors hover:bg-surface-hover"
    >
      <span
        className={clsx(
          "mt-0.5 flex h-6 w-11 flex-shrink-0 items-center rounded-full p-0.5 transition-colors",
          checked ? "bg-primary" : "bg-border"
        )}
      >
        <span
          className={clsx(
            "h-5 w-5 rounded-full bg-white transition-transform",
            checked && "translate-x-5"
          )}
        />
      </span>

      <span>
        <span className="block font-semibold">{label}</span>
        <span className="mt-0.5 block text-sm text-foreground-secondary">
          {hint}
        </span>
      </span>
    </button>
  );
}

export default function SettingsForm({ initial }: Props) {
  const [handle, setHandle] = useState(initial.handle ?? "");
  const [displayName, setDisplayName] = useState(initial.displayName ?? "");
  const [bio, setBio] = useState(initial.bio ?? "");
  const [isPublic, setIsPublic] = useState(initial.isPublic);
  const [showAvatar, setShowAvatar] = useState(initial.showAvatar);

  const [published, setPublished] = useState<string | null>(
    initial.isPublic ? initial.handle : null
  );
  const [result, setResult] = useState<ProfileResult | null>(null);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  function fieldError(field: string) {
    return result && !result.ok && result.field === field ? result.error : null;
  }

  function save() {
    setResult(null);

    startTransition(async () => {
      try {
        const response = await updateProfile({
          handle,
          displayName,
          bio,
          isPublic,
          showAvatar,
        });

        setResult(response);

        if (response.ok) {
          setPublished(isPublic ? handle.trim().toLowerCase() : null);
        }
      } catch {
        setResult({
          ok: false,
          error: "Something went wrong. Please try again.",
        });
      }
    });
  }

  async function copyLink() {
    if (!published) return;

    await navigator.clipboard.writeText(`${origin}/u/${published}`);

    setCopied(true);

    setTimeout(() => setCopied(false), 2000);
  }

  const inputClass =
    "w-full rounded-md border border-border bg-background px-4 py-2.5 outline-none transition-colors focus:border-primary";

  return (
    <div className="mt-8 flex flex-col gap-6">
      <div>
        <label className="mb-1.5 block text-sm font-semibold">Username</label>

        <input
          value={handle}
          maxLength={20}
          onChange={(event) =>
            setHandle(event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))
          }
          placeholder="your-name"
          className={inputClass}
        />

        <p className="mt-1.5 text-xs text-foreground-secondary">
          {origin}/u/{handle || "your-name"}
        </p>

        {fieldError("handle") && (
          <p className="mt-1.5 text-sm text-danger">{fieldError("handle")}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold">
          Display name
        </label>

        <input
          value={displayName}
          maxLength={40}
          onChange={(event) => setDisplayName(event.target.value)}
          placeholder="How your name appears"
          className={inputClass}
        />

        {fieldError("displayName") && (
          <p className="mt-1.5 text-sm text-danger">
            {fieldError("displayName")}
          </p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold">Bio</label>

        <textarea
          value={bio}
          maxLength={160}
          rows={3}
          onChange={(event) => setBio(event.target.value.replace(/[\r\n]+/g, " "))}
          placeholder="A line about your taste"
          className={clsx(inputClass, "resize-none")}
        />

        <p className="mt-1.5 text-right text-xs text-foreground-secondary">
          {bio.length}/160
        </p>

        {fieldError("bio") && (
          <p className="text-sm text-danger">{fieldError("bio")}</p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <Toggle
          checked={showAvatar}
          onChange={setShowAvatar}
          label="Show my Google photo"
          hint="Off by default. Your Google name is never shown."
        />

        <Toggle
          checked={isPublic}
          onChange={setIsPublic}
          label="Make my profile public"
          hint="Anyone with your link can see your top and stats. Your email, notes and hidden items are never shown."
        />
      </div>

      {published && (
        <div className="flex items-center justify-between gap-3 rounded-app border border-border bg-surface p-4">
          <p className="min-w-0 truncate text-sm">
            {origin}/u/{published}
          </p>

          <button
            type="button"
            onClick={copyLink}
            className="flex flex-shrink-0 items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm text-foreground-secondary transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      )}

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="rounded-md bg-primary px-6 py-2.5 font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save changes"}
        </button>

        {result?.ok && <span className="text-sm text-success">Saved</span>}

        {result && !result.ok && !result.field && (
          <span className="text-sm text-danger">{result.error}</span>
        )}
      </div>
    </div>
  );
}