"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import type { UserRole } from "@/types/auth";

const menuByRole: Record<UserRole, Array<{ label: string; href: string }>> = {
  SUPER_ADMIN: [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Users", href: "/settings/users" },
    { label: "Organisation", href: "/settings/org" },
    { label: "Suppression", href: "/settings/suppression" }
  ],
  CAMPAIGN_MANAGER: [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Contacts", href: "/contacts/lists" },
    { label: "Campaigns", href: "/campaigns" },
    { label: "Templates", href: "/templates" }
  ],
  VIEWER: [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Reports", href: "/campaigns" }
  ]
};

export const AppSidebar = () => {
  const role = useAuthStore((state) => state.user?.role ?? "VIEWER");
  const menu = menuByRole[role];

  return (
    <aside className="w-60 border-r border-gray-200 bg-white p-4">
      <h2 className="mb-4 text-lg font-semibold">Email Campaign</h2>
      <nav className="space-y-2">
        {menu.map((item) => (
          <Link key={item.href} href={item.href} className="block rounded px-3 py-2 text-sm hover:bg-gray-100">
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};
