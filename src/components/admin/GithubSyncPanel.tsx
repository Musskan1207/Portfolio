"use client";

import {
  CheckCircle2,
  GitBranch,
  RefreshCw,
  Save,
  Star,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { GithubIcon } from "@/components/icons/BrandIcons";
import type { GithubSyncConfigData, GithubSyncLogData } from "@/lib/types";

interface GithubSyncPanelProps {
  initialConfig: GithubSyncConfigData;
  onSyncComplete: () => void;
}

export function GithubSyncPanel({
  initialConfig,
  onSyncComplete,
}: GithubSyncPanelProps) {
  const [config, setConfig] = useState<GithubSyncConfigData>(initialConfig);
  const [excludedText, setExcludedText] = useState(
    initialConfig.excludedRepos.join(", ")
  );
  const [logs, setLogs] = useState<GithubSyncLogData[]>([]);
  const [tokenConfigured, setTokenConfigured] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  async function loadLogs() {
    const res = await fetch("/api/admin/github/sync");
    if (res.ok) {
      const data = (await res.json()) as {
        config: GithubSyncConfigData;
        logs: GithubSyncLogData[];
        tokenConfigured: boolean;
      };
      setConfig(data.config);
      setExcludedText(data.config.excludedRepos.join(", "));
      setLogs(data.logs);
      setTokenConfigured(data.tokenConfigured);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/github/sync")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            config: GithubSyncConfigData;
            logs: GithubSyncLogData[];
            tokenConfigured: boolean;
          } | null
        ) => {
          if (!active || !data) return;
          setConfig(data.config);
          setExcludedText(data.config.excludedRepos.join(", "));
          setLogs(data.logs);
          setTokenConfigured(data.tokenConfigured);
        }
      )
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveConfig() {
    setSaving(true);
    setBanner(null);
    const excludedRepos = excludedText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/admin/github/sync", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        githubUsername: config.githubUsername,
        autoSyncEnabled: config.autoSyncEnabled,
        syncIntervalMinutes: Number(config.syncIntervalMinutes),
        includeForks: config.includeForks,
        excludedRepos,
      }),
    });
    setSaving(false);
    if (res.ok) {
      const updated = (await res.json()) as GithubSyncConfigData;
      setConfig(updated);
      setBanner({ type: "ok", text: "GitHub sync settings saved." });
    } else {
      setBanner({ type: "err", text: "Failed to save sync settings." });
    }
  }

  async function handleSyncNow() {
    setSyncing(true);
    setBanner(null);
    try {
      await handleSaveConfig();
      const res = await fetch("/api/admin/github/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ githubUsername: config.githubUsername }),
      });
      const result = (await res.json()) as {
        status: "success" | "error";
        message: string;
      };
      setBanner({
        type: result.status === "success" ? "ok" : "err",
        text: result.message,
      });
      await loadLogs();
      onSyncComplete();
    } catch {
      setBanner({ type: "err", text: "Network error during GitHub sync." });
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            GitHub Live Repository Sync
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pull public repositories via GitHub REST API while preserving custom Admin
            titles, featured badges, architecture notes, and demo URLs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncNow}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
          <span>{syncing ? "Syncing GitHub..." : "Sync GitHub Repos Now"}</span>
        </button>
      </div>

      {banner && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            banner.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {banner.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Telemetry Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Username</div>
          <div className="mt-1 flex items-center gap-1.5 font-mono text-base font-bold">
            <GithubIcon className="h-4 w-4 text-slate-700" />@{config.githubUsername}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Public Repos</div>
          <div className="mt-1 font-mono text-xl font-bold">
            {config.totalPublicRepos}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total Stars</div>
          <div className="mt-1 flex items-center gap-1.5 font-mono text-xl font-bold">
            <Star className="h-4 w-4 text-amber-500" />
            {config.totalStars}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">API Auth Token</div>
          <div className="mt-1 text-xs font-semibold">
            {tokenConfigured ? (
              <span className="text-emerald-700">GITHUB_TOKEN Active (5,000 req/hr)</span>
            ) : (
              <span className="text-amber-700">Public Unauthenticated (60 req/hr)</span>
            )}
          </div>
        </div>
      </div>

      {/* Configuration Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold">Sync Configuration &amp; Filters</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              GitHub Username
            </label>
            <input
              value={config.githubUsername}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, githubUsername: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Auto-Sync Interval (minutes)
            </label>
            <input
              type="number"
              min={5}
              max={1440}
              value={config.syncIntervalMinutes}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  syncIntervalMinutes: Number(e.target.value) || 60,
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Excluded Repositories (comma-separated repo names)
            </label>
            <input
              value={excludedText}
              onChange={(e) => setExcludedText(e.target.value)}
              placeholder="e.g. Portfolio, scratch-repo, dotfiles"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-6">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={config.autoSyncEnabled}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, autoSyncEnabled: e.target.checked }))
              }
              className="h-4 w-4 accent-blue-600"
            />
            <span>Enable Automatic Periodic Revalidation</span>
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={config.includeForks}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, includeForks: e.target.checked }))
              }
              className="h-4 w-4 accent-blue-600"
            />
            <span className="inline-flex items-center gap-1">
              <GitBranch className="h-3.5 w-3.5" />
              Include Forked Repositories
            </span>
          </label>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={handleSaveConfig}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Saving..." : "Save Sync Rules"}</span>
          </button>
        </div>
      </div>

      {/* Real-Time Sync Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold">Recent Sync Logs</h2>
        {logs.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            No sync runs recorded yet. Click &ldquo;Sync GitHub Repos Now&rdquo; above to
            fetch live repositories for @{config.githubUsername}.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        log.status === "success"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {log.status}
                    </span>
                    <span className="text-xs font-semibold text-slate-800">
                      {log.message}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-3 font-mono text-[11px] text-slate-600">
                  <span>Added: {log.addedCount}</span>
                  <span>Updated: {log.updatedCount}</span>
                  <span>Unchanged: {log.unchangedCount}</span>
                </div>

                {log.details.length > 0 && (
                  <div className="mt-2 max-h-28 overflow-y-auto rounded-lg bg-white p-2.5 font-mono text-[11px] text-slate-600">
                    {log.details.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
