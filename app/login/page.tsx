import { signIn } from "@/lib/auth";

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center p-6 text-foreground">
      <div className="w-full max-w-sm rounded-tl-[72px] rounded-tr-3xl rounded-br-3xl rounded-bl-3xl bg-iridescent p-[2px] shadow-card-hover">
        <div className="rounded-tl-[70px] rounded-tr-[22px] rounded-br-[22px] rounded-bl-[22px] bg-background px-8 pb-8 pt-14 text-center">
          <h1 className="font-display-wide text-4xl text-iridescent">
            Tastedex
          </h1>

          <p className="mt-3 text-foreground-secondary">
            Your collection, graded.
          </p>

          <form
            className="mt-10"
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              className="w-full rounded-app bg-iridescent py-3 font-bold text-background transition-opacity hover:opacity-90"
            >
              Continue with Google
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}