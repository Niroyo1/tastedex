import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SettingsForm from "@/components/profile/settings-form";

export default async function SettingsPage() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      handle: true,
      displayName: true,
      bio: true,
      isPublic: true,
      showAvatar: true,
    },
  });

  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display-wide text-3xl">Settings</h1>

      <p className="mt-2 text-foreground-secondary">
        Control how you appear to others.
      </p>

      <SettingsForm initial={user} />
    </div>
  );
}