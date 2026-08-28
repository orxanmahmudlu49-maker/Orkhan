"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AppUser } from "@/lib/types";
import { ROLE_LABELS } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/", label: "Əsas səhifə" },
  { href: "/performance", label: "Performans" },
  { href: "/objectives", label: "Hədəflər" },
  { href: "/org-chart", label: "Təşkilati Sxem" },
  { href: "/profile", label: "Şəxsi Kartım" },
  { href: "/search", label: "İşçi Axtarışı" },
];

const ADMIN_ITEMS = [{ href: "/admin", label: "Admin Panel" }];

export default function Sidebar({ user }: { user: AppUser }) {
  const pathname = usePathname();
  const items =
    user.role === "admin" || user.role === "hrbp"
      ? [...NAV_ITEMS, ...ADMIN_ITEMS]
      : NAV_ITEMS;

  return (
    <aside className="w-64 shrink-0 bg-slate-900 text-slate-200 min-h-screen flex flex-col">
      <div className="px-5 py-5 border-b border-slate-800">
        <p className="font-semibold text-white">Azersun Portal</p>
        <p className="text-xs text-slate-400 mt-0.5">
          {user.first_name} {user.last_name} · {ROLE_LABELS[user.role]}
        </p>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg px-3 py-2 text-sm transition ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <form action="/api/auth/signout" method="post" className="px-2 py-4 border-t border-slate-800">
        <button
          type="submit"
          className="w-full text-left rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition"
        >
          Çıxış
        </button>
      </form>
    </aside>
  );
}
