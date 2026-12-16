"use client";

import { Check, Eye, Palette, Sparkles } from "lucide-react";
import { useState } from "react";
import { THEME_PRESETS } from "@/lib/seed-data";
import { buildThemeCssVars, isHexDark } from "@/lib/theme-utils";
import type {
  CardStyle,
  FontPairing,
  ThemePresetId,
  ThemeSettingsData,
  VisibleSections,
} from "@/lib/types";

interface ThemeStudioPanelProps {
  initialTheme: ThemeSettingsData;
  onSaved: (theme: ThemeSettingsData) => void;
}

const SECTION_LABELS: { key: keyof VisibleSections; label: string }[] = [
  { key: "hero", label: "Hero Banner & Telemetry" },
  { key: "projects", label: "AI Projects & GitHub Showcase" },
  { key: "experience", label: "Experience & Hackathons" },
  { key: "skills", label: "Categorized Skills Matrix" },
  { key: "education", label: "Education" },
  { key: "certifications", label: "Certifications" },
  { key: "leadership", label: "Leadership & Extracurriculars" },
  { key: "contact", label: "Contact Form & Direct Info" },
];

export function ThemeStudioPanel({ initialTheme, onSaved }: ThemeStudioPanelProps) {
  const [draft, setDraft] = useState<ThemeSettingsData>(initialTheme);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  function applyPreset(presetId: ThemePresetId) {
    const p = THEME_PRESETS[presetId];
    setDraft((prev) => ({
      ...prev,
      preset: p.id,
      primaryAccent: p.primaryAccent,
      secondaryAccent: p.secondaryAccent,
      backgroundSurface: p.backgroundSurface,
      cardSurface: p.cardSurface,
      textPrimary: p.textPrimary,
      cardStyle: p.cardStyle,
    }));
  }

  async function handlePublish() {
    setSaving(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/theme", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preset: draft.preset,
          primaryAccent: draft.primaryAccent,
          secondaryAccent: draft.secondaryAccent,
          backgroundSurface: draft.backgroundSurface,
          cardSurface: draft.cardSurface,
          textPrimary: draft.textPrimary,
          cardStyle: draft.cardStyle,
          fontPairing: draft.fontPairing,
          visibleSections: draft.visibleSections,
        }),
      });
      const data = (await res.json()) as ThemeSettingsData & { error?: string };
      if (!res.ok) {
        setStatusMsg(data.error || "Failed to publish theme");
      } else {
        onSaved(data);
        setStatusMsg("Theme published live across the public portfolio!");
      }
    } catch {
      setStatusMsg("Network error saving theme.");
    } finally {
      setSaving(false);
    }
  }

  const previewVars = buildThemeCssVars(draft);
  const previewDark = draft.preset === "dark" || isHexDark(draft.backgroundSurface);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Theme &amp; Appearance Studio
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Control site-wide presets, custom hex colors, card geometry, typography, and
            section visibility with instant preview.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePublish}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          <span>{saving ? "Publishing..." : "Publish Theme"}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {statusMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-6 lg:col-span-7">
          {/* Presets */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Palette className="h-4 w-4 text-blue-600" />
              Theme Presets
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((key) => {
                const p = THEME_PRESETS[key];
                const active = draft.preset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                      active
                        ? "border-blue-600 ring-2 ring-blue-600/20"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-sm font-bold">{p.label}</span>
                      {active && <Check className="h-4 w-4 text-blue-600" />}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{p.description}</p>
                    <div className="mt-3 flex items-center gap-1.5">
                      <span
                        className="h-4 w-4 rounded-full border border-slate-300"
                        style={{ backgroundColor: p.backgroundSurface }}
                      />
                      <span
                        className="h-4 w-4 rounded-full border border-slate-300"
                        style={{ backgroundColor: p.cardSurface }}
                      />
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: p.primaryAccent }}
                      />
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: p.secondaryAccent }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hex Color Pickers */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold">Custom Color Tokens</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["primaryAccent", "Primary Accent"],
                  ["secondaryAccent", "Secondary Accent"],
                  ["backgroundSurface", "Background Surface"],
                  ["cardSurface", "Card Surface"],
                  ["textPrimary", "Primary Typography"],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    {label}
                  </span>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
                    <input
                      type="color"
                      value={draft[field]}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, [field]: e.target.value }))
                      }
                      className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={draft[field]}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, [field]: e.target.value }))
                      }
                      className="w-full bg-transparent font-mono text-xs font-semibold uppercase outline-none"
                    />
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Card Style & Typography */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold">Card Style</h2>
              <div className="mt-3 space-y-2">
                {(["bordered", "elevated", "glass"] as CardStyle[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, cardStyle: style }))}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold capitalize ${
                      draft.cardStyle === style
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{style}</span>
                    {draft.cardStyle === style && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold">Font Pairing</h2>
              <div className="mt-3 space-y-2">
                {(
                  [
                    ["editorial", "Editorial (Jakarta + Serif)"],
                    ["geometric", "Geometric (Space Grotesk)"],
                    ["technical", "Technical (JetBrains Mono)"],
                  ] as [FontPairing, string][]
                ).map(([pairing, label]) => (
                  <button
                    key={pairing}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, fontPairing: pairing }))
                    }
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                      draft.fontPairing === pairing
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{label}</span>
                    {draft.fontPairing === pairing && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section Visibility Toggles */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold">Public Section Visibility</h2>
            <p className="mt-1 text-xs text-slate-500">
              Show or hide any portfolio section instantly.
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {SECTION_LABELS.map(({ key, label }) => {
                const enabled = draft.visibleSections[key];
                return (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold"
                  >
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          visibleSections: {
                            ...prev.visibleSections,
                            [key]: e.target.checked,
                          },
                        }))
                      }
                      className="h-4 w-4 accent-blue-600"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Preview */}
        <div className="lg:col-span-5">
          <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-600">
              <span className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-blue-600" />
                Live Theme Preview
              </span>
              <span className="font-mono uppercase">{draft.preset}</span>
            </div>

            <div
              style={{
                ...previewVars,
                backgroundColor: draft.backgroundSurface,
                color: draft.textPrimary,
              }}
              className="rounded-xl border border-slate-200 p-5 transition-colors"
            >
              <span
                className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: `${draft.primaryAccent}1A`,
                  color: draft.primaryAccent,
                }}
              >
                AI Engineer &amp; RAG Architect
              </span>
              <h3 className="mt-3 text-xl font-extrabold tracking-tight">
                Muskan Kumari
              </h3>
              <p
                className="mt-1 text-xs"
                style={{ color: previewDark ? "#94A3B8" : "#475569" }}
              >
                Two-stage hybrid retrieval pipelines, clinical ML fairness, and live
                GitHub repositories.
              </p>

              <div
                className={`mt-4 rounded-xl p-4 ${
                  draft.cardStyle === "elevated"
                    ? "shadow-lg"
                    : draft.cardStyle === "glass"
                    ? "backdrop-blur-md border border-white/40 shadow"
                    : "border"
                }`}
                style={{
                  backgroundColor: draft.cardSurface,
                  borderColor: previewDark ? "rgba(255,255,255,0.12)" : "#E2E8F0",
                }}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>DocuRerank RAG Engine</span>
                  <span style={{ color: draft.secondaryAccent }}>2026</span>
                </div>
                <p
                  className="mt-1.5 text-[11px]"
                  style={{ color: previewDark ? "#94A3B8" : "#475569" }}
                >
                  ChromaDB + BM25 + FlashRank + Groq LPU (~0.6s latency)
                </p>
                <div className="mt-3 flex gap-2">
                  <span
                    className="rounded-lg px-2.5 py-1 text-[10px] font-semibold text-white"
                    style={{ backgroundColor: draft.primaryAccent }}
                  >
                    Live Demo
                  </span>
                  <span
                    className="rounded-lg border px-2.5 py-1 text-[10px] font-semibold"
                    style={{
                      borderColor: previewDark ? "rgba(255,255,255,0.15)" : "#E2E8F0",
                    }}
                  >
                    GitHub
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
