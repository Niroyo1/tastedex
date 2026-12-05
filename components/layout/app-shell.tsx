"use client";

import { ReactNode, useState } from "react";
import Sidebar from "./sidebar";
import Topbar from "./topbar";

interface Props {
  isAdmin: boolean;
  userMenu: ReactNode;
  children: ReactNode;
}

export default function AppShell({ isAdmin, userMenu, children }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex h-dvh text-foreground">
      <Sidebar
        isAdmin={isAdmin}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMenuOpen(true)}>{userMenu}</Topbar>

        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}