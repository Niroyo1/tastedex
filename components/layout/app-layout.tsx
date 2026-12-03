import { ReactNode } from "react";
import Sidebar from "./sidebar";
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
    <div className="flex h-screen bg-zinc-950 text-white">

      <Sidebar isAdmin={admin} />

      <div className="flex flex-1 flex-col">

        <Topbar>
          <UserMenu />
        </Topbar>

        <main className="flex-1 overflow-auto p-8">
          {children}
        </main>

      </div>

    </div>
  );
}