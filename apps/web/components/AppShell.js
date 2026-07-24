"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { getToken, clearToken } from "../lib/api";
import { Brand } from "./Brand";

const NAV = [
  {
    href: "/inbox",
    label: "Inbox",
    icon: (
      <path d="M4 13h4l2 3h4l2-3h4M4 13V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" />
    ),
  },
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: <path d="M3 3v18h18M7 14v3M12 9v8M17 5v12" />,
  },
];

export default function AppShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) router.replace("/login");
    else setReady(true);
  }, [router]);

  if (!ready) return null;

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 shrink-0 flex-col border-r border-hair bg-ink-1">
        <div className="border-b border-hair px-5 py-5">
          <Brand sub="Private edition · demo" />
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV.map((n) => {
            const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-brand/12 text-brand-2 ring-1 ring-brand/25"
                    : "text-fg-muted hover:bg-ink-2 hover:text-fg"
                }`}
              >
                <svg
                  className="h-[18px] w-[18px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {n.icon}
                </svg>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-hair p-3">
          <button
            onClick={() => {
              clearToken();
              router.replace("/login");
            }}
            className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-fg-faint transition hover:bg-ink-2 hover:text-fg"
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
