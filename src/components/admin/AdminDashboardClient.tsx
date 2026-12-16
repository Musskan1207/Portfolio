"use client";

import {
  FolderGit2,
  Inbox,
  Palette,
  RefreshCw,
  UserCog,
} from "lucide-react";
import { GithubIcon } from "@/components/icons/BrandIcons";
import Link from "next/link";
import { useState } from "react";
import type { PortfolioSnapshot } from "@/lib/types";
import { AdminShell, type AdminTab } from "./AdminShell";
import { CvContentEditorPanel } from "./CvContentEditorPanel";
import { GithubSyncPanel } from "./GithubSyncPanel";
import { ProjectsManagerPanel } from "./ProjectsManagerPanel";
import { ThemeStudioPanel } from "./ThemeStudioPanel";

interface AdminOverviewData {
  totalProjects: number;
  publishedProjects: number;
  syncedRepos: number;
  unreadMessages: number;
  totalMessages: number;
  activeTheme: string;
  lastSyncAt: string | null;
}

interface AdminDashboardClientProps {
  initialTab: AdminTab;
  initialOverview: AdminOverviewData;
  initialSnapshot: PortfolioSnapshot;
  adminEmail: string;
}

export function AdminDashboardClient({
  initialTab,
  initialOverview,
  initialSnapshot,
  adminEmail,
}: AdminDashboardClientProps) {
  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [overview, setOverview] = useState<AdminOverviewData>(initialOverview);
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot>(initialSnapshot);

  async function refreshAll() {
    const res = await fetch("/api/admin/overview");
    if (res.ok) {
      const data = (await res.json()) as {
        overview: AdminOverviewData;
        snapshot: PortfolioSnapshot;
      };
      setOverview(data.overview);
      setSnapshot(data.snapshot);
    }
  }

  return (
    <AdminShell
      activeTab={tab}
      onSelectTab={(t) => setTab(t)}
      unreadCount={overview.unreadMessages}
      storageDriver={snapshot.storageDriver}
      adminEmail={adminEmail}
    >
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Admin Dashboard Overview
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage Muskan Kumari&apos;s live portfolio, theme appearance, GitHub sync,
                and incoming messages.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refreshAll()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Metrics
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">Total Projects</div>
              <div className="mt-2 font-mono text-2xl font-bold">
                {overview.totalProjects}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                {overview.publishedProjects} published live
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">
                Synced GitHub Repos
              </div>
              <div className="mt-2 font-mono text-2xl font-bold">
                {overview.syncedRepos}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                @{snapshot.githubConfig.githubUsername}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">Unread Messages</div>
              <div className="mt-2 font-mono text-2xl font-bold text-blue-600">
                {overview.unreadMessages}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                {overview.totalMessages} total in inbox
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">Active Theme</div>
              <div className="mt-2 text-lg font-bold capitalize">
                {snapshot.theme.preset}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: snapshot.theme.primaryAccent }}
                />
                {snapshot.theme.primaryAccent}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">Last GitHub Sync</div>
              <div className="mt-2 text-xs font-bold">
                {overview.lastSyncAt
                  ? new Date(overview.lastSyncAt).toLocaleString()
                  : "Not synced yet"}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                Status: {snapshot.githubConfig.lastSyncStatus}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-bold">Quick Actions</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => setTab("theme")}
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-blue-300 hover:bg-blue-50/40"
              >
                <Palette className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="text-xs font-bold">Customize Theme</div>
                  <div className="text-[11px] text-slate-500">
                    Presets, hex pickers &amp; layout
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTab("github")}
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-blue-300 hover:bg-blue-50/40"
              >
                <GithubIcon className="h-5 w-5 text-slate-800" />
                <div>
                  <div className="text-xs font-bold">Sync GitHub Repos</div>
                  <div className="text-[11px] text-slate-500">
                    Pull live stars &amp; repositories
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTab("projects")}
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-blue-300 hover:bg-blue-50/40"
              >
                <FolderGit2 className="h-5 w-5 text-indigo-600" />
                <div>
                  <div className="text-xs font-bold">Manage Projects</div>
                  <div className="text-[11px] text-slate-500">
                    Add case studies &amp; overrides
                  </div>
                </div>
              </button>

              <Link
                href="/admin/inbox"
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-blue-300 hover:bg-blue-50/40"
              >
                <Inbox className="h-5 w-5 text-emerald-600" />
                <div>
                  <div className="text-xs font-bold">Open CMS Inbox</div>
                  <div className="text-[11px] text-slate-500">
                    {overview.unreadMessages} unread contact inquiries
                  </div>
                </div>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                <UserCog className="h-4 w-4 text-blue-600" />
                <span>Active Public Profile Snapshot</span>
              </div>
              <button
                type="button"
                onClick={() => setTab("content")}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Edit CV &amp; Bio →
              </button>
            </div>
            <div className="mt-3 text-sm font-semibold">{snapshot.profile.name}</div>
            <div className="text-xs text-slate-500">{snapshot.profile.headline}</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {snapshot.profile.summary}
            </p>
          </div>
        </div>
      )}

      {tab === "theme" && (
        <ThemeStudioPanel
          initialTheme={snapshot.theme}
          onSaved={(updatedTheme) => {
            setSnapshot((prev) => ({ ...prev, theme: updatedTheme }));
            void refreshAll();
          }}
        />
      )}

      {tab === "github" && (
        <GithubSyncPanel
          initialConfig={snapshot.githubConfig}
          onSyncComplete={() => void refreshAll()}
        />
      )}

      {tab === "projects" && (
        <ProjectsManagerPanel
          projects={snapshot.projects}
          onRefresh={() => void refreshAll()}
        />
      )}

      {tab === "content" && (
        <CvContentEditorPanel
          snapshot={snapshot}
          onRefresh={() => void refreshAll()}
        />
      )}
    </AdminShell>
  );
}
