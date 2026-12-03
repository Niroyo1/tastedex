import { signIn } from "@/lib/auth";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-8 text-white">
      <div className="w-full max-w-sm rounded-app border border-border bg-surface p-8 text-center">
        <h1 className="text-3xl font-bold">Tastedex</h1>

        <p className="mt-2 text-foreground-secondary">
          Sign in to continue
        </p>

        <form
          className="mt-8"
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="w-full rounded-md bg-primary py-3 font-semibold text-background transition-opacity hover:opacity-90"
          >
            Continue with Google
          </button>
        </form>
      </div>
    </div>
  );
}