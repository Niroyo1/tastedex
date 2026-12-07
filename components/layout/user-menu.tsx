import Link from "next/link";
import { LogOut } from "lucide-react";
import { auth, signOut } from "@/lib/auth";

export default async function UserMenu() {
  const session = await auth();
  const user = session?.user;

  if (!user) return null;

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/settings"
        title="Settings"
        className="block rounded-full transition-opacity hover:opacity-80"
      >
        {user.image ? (
          <img
            src={user.image}
            alt={user.name ?? ""}
            referrerPolicy="no-referrer"
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="h-10 w-10 rounded-full bg-surface-hover" />
        )}
      </Link>

      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
      >
        <button
          type="submit"
          title="Sign out"
          className="flex h-10 w-10 items-center justify-center rounded-md text-foreground-secondary transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          <LogOut size={18} />
        </button>
      </form>
    </div>
  );
}