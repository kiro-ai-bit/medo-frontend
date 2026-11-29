"use client";

import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { SessionGuard } from "@features/auth";
import { PatientContextBar } from "@features/patient-context";
import { ThemeShell } from "@features/gamification";
import { NotificationBell } from "@features/notifications";
import { useSessionStore } from "@lib/state/client/sessionStore";

function HeaderUser() {
  const name = useSessionStore((s) => s.me?.displayName);
  if (!name) return null;
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <Link
      href="/profile"
      aria-label={`Profile — ${name}`}
      className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-zinc-100"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white">
        {initial}
      </span>
      <span className="max-w-40 truncate text-sm font-medium text-zinc-700">
        {name}
      </span>
    </Link>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <SessionGuard>
        <ThemeShell>
          <div className="flex items-center justify-between border-b border-zinc-200 bg-white/60 px-4 py-2">
            <div className="flex items-center gap-4">
              <Link
                href="/today"
                className="text-sm font-semibold text-zinc-900"
              >
                Medo
              </Link>
              <Link
                href="/medicines"
                className="text-sm text-zinc-600 hover:underline"
              >
                Medicines
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/care-links"
                className="text-sm text-zinc-600 hover:underline"
              >
                Care
              </Link>
              <NotificationBell />
              <HeaderUser />
              <Link
                href="/profile"
                className="text-sm text-zinc-600 hover:underline"
              >
                Profile
              </Link>
            </div>
          </div>
          <PatientContextBar />
          {children}
        </ThemeShell>
      </SessionGuard>
    </Suspense>
  );
}
