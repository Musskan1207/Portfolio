"use client";

import {
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { GithubIcon } from "@/components/icons/BrandIcons";
import type { ProjectData } from "@/lib/types";

interface ProjectsManagerPanelProps {
  projects: ProjectData[];
  onRefresh: () => void;
}

interface ProjectFormState {
  id?: string;
  title: string;
  year: string;
  category: string;
  summary: string;
  highlightsText: string;
  techStackText: string;
  githubUrl: string;
  demoUrl: string;
  screenshotUrl: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  source: "manual" | "github";
}

const EMPTY_FORM: ProjectFormState = {
  title: "",
  year: "2026",
  category: "RAG & AI",
  summary: "",
  highlightsText: "",
  techStackText: "",
  githubUrl: "",
  demoUrl: "",
  screenshotUrl: "",
  featured: false,
  published: true,
  sortOrder: 10,
  source: "manual",
};

export function ProjectsManagerPanel({
  projects,
  onRefresh,
}: ProjectsManagerPanelProps) {
  const [editing, setEditing] = useState<ProjectFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  function openNew() {
    setEditing({ ...EMPTY_FORM, sortOrder: projects.length + 1 });
  }

  function openEdit(p: ProjectData) {
    setEditing({
      id: p.id,
      title: p.title,
      year: p.year,
      category: p.category,
      summary: p.summary,
      highlightsText: p.highlights.join("\n"),
      techStackText: p.techStack.join(", "),
      githubUrl: p.githubUrl || "",
      demoUrl: p.demoUrl || "",
      screenshotUrl: p.screenshotUrl || "",
      featured: p.featured,
      published: p.published,
      sortOrder: p.sortOrder,
      source: p.source,
    });
  }

  async function handleSave() {
    if (!editing) return;
    setSaving(true);
    setMsg("");

    const payload = {
      title: editing.title,
      year: editing.year,
      category: editing.category,
      summary: editing.summary,
      highlights: editing.highlightsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      techStack: editing.techStackText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      githubUrl: editing.githubUrl.trim() || null,
      demoUrl: editing.demoUrl.trim() || null,
      screenshotUrl: editing.screenshotUrl.trim() || null,
      featured: editing.featured,
      published: editing.published,
      sortOrder: Number(editing.sortOrder) || 0,
      ...(editing.source === "github"
        ? {
            customTitleOverride: editing.title,
            customSummaryOverride: editing.summary,
          }
        : {}),
    };

    const url = editing.id
      ? `/api/admin/projects/${editing.id}`
      : "/api/admin/projects";
    const method = editing.id ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (res.ok) {
      setEditing(null);
      setMsg("Project saved and live portfolio updated.");
      onRefresh();
    } else {
      const err = (await res.json()) as { error?: string };
      setMsg(err.error || "Failed to save project.");
    }
  }

  async function toggleFlag(p: ProjectData, field: "featured" | "published") {
    await fetch(`/api/admin/projects/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !p[field] }),
    });
    onRefresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this project permanently?")) return;
    await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    onRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Projects Manager</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create manual case studies or customize synced GitHub repositories (titles,
            highlights, demo links, screenshots, priority, and visibility).
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Manual Project</span>
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {msg}
        </div>
      )}

      {/* Editor Modal / Inline Drawer */}
      {editing && (
        <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">
              {editing.id ? `Edit Project: ${editing.title}` : "New Manual Project"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Project Title {editing.source === "github" && "(Overrides GitHub Name)"}
              </label>
              <input
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Year
              </label>
              <input
                value={editing.year}
                onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="RAG & AI">RAG &amp; AI</option>
                <option value="Healthcare AI">Healthcare AI</option>
                <option value="Security">Security</option>
                <option value="GitHub Live Repos">GitHub Live Repos</option>
                <option value="Systems">Systems</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Sort Priority (Lower = First)
              </label>
              <input
                type="number"
                value={editing.sortOrder}
                onChange={(e) =>
                  setEditing({ ...editing, sortOrder: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="flex items-end gap-4 pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) =>
                    setEditing({ ...editing, featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-blue-600"
                />
                <span>Featured</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={editing.published}
                  onChange={(e) =>
                    setEditing({ ...editing, published: e.target.checked })
                  }
                  className="h-4 w-4 accent-blue-600"
                />
                <span>Published</span>
              </label>
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Executive Summary
              </label>
              <textarea
                rows={2}
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Architecture Highlights (one bullet point per line)
              </label>
              <textarea
                rows={4}
                value={editing.highlightsText}
                onChange={(e) =>
                  setEditing({ ...editing, highlightsText: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Tech Stack Tags (comma-separated)
              </label>
              <input
                value={editing.techStackText}
                onChange={(e) =>
                  setEditing({ ...editing, techStackText: e.target.value })
                }
                placeholder="Python, ChromaDB, Rank-BM25, FlashRank"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                GitHub URL
              </label>
              <input
                value={editing.githubUrl}
                onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Live Demo URL
              </label>
              <input
                value={editing.demoUrl}
                onChange={(e) => setEditing({ ...editing, demoUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Screenshot Image URL (optional)
              </label>
              <input
                value={editing.screenshotUrl}
                onChange={(e) =>
                  setEditing({ ...editing, screenshotUrl: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? "Saving..." : "Save Project"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Project List */}
      <div className="space-y-3">
        {projects.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-900">{p.title}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  {p.category}
                </span>
                {p.source === "github" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white">
                    <GithubIcon className="h-3 w-3" />
                    GitHub Sync
                  </span>
                )}
                {p.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                    <Sparkles className="h-3 w-3" />
                    Featured
                  </span>
                )}
                {!p.published && (
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                    Hidden
                  </span>
                )}
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">{p.summary}</p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFlag(p, "featured")}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                  p.featured
                    ? "border-amber-300 bg-amber-50 text-amber-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {p.featured ? "Featured ★" : "Feature"}
              </button>

              <button
                type="button"
                onClick={() => toggleFlag(p, "published")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {p.published ? (
                  <>
                    <Eye className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Published</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                    <span>Hidden</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => openEdit(p)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(p.id)}
                className="inline-flex items-center rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                aria-label="Delete project"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
