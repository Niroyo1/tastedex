import { ReactNode } from "react";
import AppShell from "./app-shell";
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
    <AppShell isAdmin={admin} userMenu={<UserMenu />}>
      {children}
    </AppShell>
  );
}