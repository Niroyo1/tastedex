import { ReactNode } from "react";
import Topbar from "./topbar";
import UserMenu from "./user-menu";
import { auth } from "@/lib/auth";
import { isAdmin } from "@/lib/session";

interface Props {
  children: ReactNode;
}

export default async function AppLayout({
  children,
}: Props) {
  const session = await auth();

  if (!session?.user) {
    return <>{children}</>;
  }

  const admin = await isAdmin();

  return (
    <div className="flex min-h-dvh flex-col text-foreground">
      <Topbar isAdmin={admin}>
        <UserMenu />
      </Topbar>

      <main className="w-full flex-1 p-3 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}