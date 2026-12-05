"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";
import clsx from "clsx";
import SyncAll from "./sync-all";

const navigation = [
  {
    title: "Home",
    href: "/",
    icon: Home,
  },
];

interface Props {
  isAdmin: boolean;
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ isAdmin, open, onClose }: Props) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-background transition-transform duration-300 lg:static lg:z-auto lg:translate-x-0 lg:glass",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-6">
          <h1 className="font-display-wide text-2xl text-iridescent">
            Tastedex
          </h1>
        </div>

        <nav className="flex flex-col gap-1 px-3">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={clsx(
                  "flex items-center gap-3 rounded-app px-4 py-3 transition",
                  pathname === item.href
                    ? "bg-surface-hover text-foreground"
                    : "text-foreground-secondary hover:bg-surface hover:text-foreground"
                )}
              >
                <Icon size={20} />
                {item.title}
              </Link>
            );
          })}

          {isAdmin && <SyncAll />}
        </nav>
      </aside>
    </>
  );
}