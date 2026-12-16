"use client";

import {
  ExternalLink,
  FolderGit2,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  UserCog,
  X,
} from "lucide-react";
import { GithubIcon } from "@/components/icons/BrandIcons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

export type AdminTab = "overview" | "theme" | "github" | "projects" | "content" | "inbox";

interface AdminShellProps {
  activeTab: AdminTab;
  onSelectTab?: (tab: AdminTab) => void;
  unreadCount: number;
  storageDriver: "postgres" | "sqlite-local";
  adminEmail: string;
  children: ReactNode;
}

export function AdminShell({
  activeTab,
  onSelectTab,
  unreadCount,
  storageDriver,
  adminEmail,
  children,
}: AdminShellProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const navItems: {
    id: AdminTab;
    label: string;
    href: string;
    icon: ReactNode;
    badge?: number;
  }[] = [
    {
      id: "overview",
      label: "Overview",
      href: "/admin",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "theme",
      label: "Theme Studio",
      href: "/admin?tab=theme",
      icon: <Palette className="h-4 w-4" />,
    },
    {
      id: "github",
      label: "GitHub Sync",
      href: "/admin?tab=github",
      icon: <GithubIcon className="h-4 w-4" />,
    },
    {
      id: "projects",
      label: "Projects Manager",
      href: "/admin?tab=projects",
      icon: <FolderGit2 className="h-4 w-4" />,
    },
    {
      id: "content",
      label: "CV & Profile Editor",
      href: "/admin?tab=content",
      icon: <UserCog className="h-4 w-4" />,
    },
    {
      id: "inbox",
      label: "CMS Inbox",
      href: "/admin/inbox",
      icon: <Inbox className="h-4 w-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center gap-2.5 px-2 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
            MK
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">Portfolio CMS</div>
            <div className="text-[11px] text-slate-500">Muskan Kumari</div>
          </div>
        </div>

        <nav className="mt-6 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const cls = `flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`;

            if (item.id !== "inbox" && onSelectTab) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={cls}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    {item.label}
                  </span>
                </button>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cls}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-200 pt-4">
        <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500">
          <div className="font-semibold text-slate-700">
            DB:{" "}
            {storageDriver === "postgres" ? "PostgreSQL (Prisma)" : "Local SQLite Preview"}
          </div>
          <div className="mt-0.5 truncate">{adminEmail}</div>
        </div>

        <Link
          href="/"
          target="_blank"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <span>View Live Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 rounded-lg p-1 text-slate-500"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-1.5"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold">Muskan Portfolio CMS</span>
          </div>
          <Link
            href="/admin/inbox"
            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700"
          >
            <Inbox className="h-3.5 w-3.5" />
            <span>{unreadCount}</span>
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
