"use client";

import { motion } from "framer-motion";
import {
  ExternalLink,
  GitFork,
  Layers,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { GithubIcon } from "@/components/icons/BrandIcons";
import { getCardClassName } from "@/lib/theme-utils";
import type { CardStyle, ProjectData } from "@/lib/types";

interface ProjectsShowcaseProps {
  projects: ProjectData[];
  cardStyle: CardStyle;
  isDark: boolean;
}

const DEFAULT_CATEGORIES = [
  "All",
  "RAG & AI",
  "Healthcare AI",
  "Security",
  "GitHub Live Repos",
];

export function ProjectsShowcase({
  projects,
  cardStyle,
  isDark,
}: ProjectsShowcaseProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");
  const cardCls = getCardClassName(cardStyle, isDark);

  const categories = useMemo(() => {
    const dynamicCats = Array.from(new Set(projects.map((p) => p.category)));
    const combined = [...DEFAULT_CATEGORIES];
    for (const c of dynamicCats) {
      if (!combined.includes(c)) combined.push(c);
    }
    return combined;
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCat =
        selectedCategory === "All" ||
        (selectedCategory === "GitHub Live Repos"
          ? p.source === "github"
          : p.category.toLowerCase() === selectedCategory.toLowerCase());

      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = [
        p.title,
        p.summary,
        p.category,
        ...p.techStack,
        ...p.highlights,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, selectedCategory, query]);

  return (
    <section
      id="projects"
      className="border-t py-16 sm:py-20"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div
              className="font-mono-tech inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest"
              style={{ color: "var(--accent-primary)" }}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Engineering Portfolio</span>
            </div>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Featured AI Systems &amp; Live Repositories
            </h2>
            <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--text-muted)" }}>
              Production RAG pipelines, fairness-audited clinical ML models, and live
              GitHub repositories synchronized automatically.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--text-subtle)" }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by tech, RAG, Python..."
              className="w-full rounded-xl border py-2.5 pr-4 pl-10 text-sm outline-none transition-colors focus:ring-2"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--card-surface)",
                color: "var(--text-primary)",
              }}
            />
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all"
                style={{
                  borderColor: active ? "var(--accent-primary)" : "var(--border-subtle)",
                  backgroundColor: active
                    ? "var(--accent-primary)"
                    : "var(--card-surface)",
                  color: active ? "#FFFFFF" : "var(--text-muted)",
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        {filtered.length === 0 ? (
          <div
            className={`mt-8 rounded-2xl p-10 text-center ${cardCls}`}
            style={{ backgroundColor: "var(--card-surface)" }}
          >
            <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              No projects match your current filter. Try clearing the search or choosing
              &ldquo;All&rdquo;.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {filtered.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                className={`group flex flex-col justify-between rounded-2xl p-6 transition-transform hover:-translate-y-0.5 ${cardCls}`}
                style={{ backgroundColor: "var(--card-surface)" }}
              >
                <div>
                  {project.screenshotUrl && (
                    <div
                      className="mb-4 overflow-hidden rounded-xl border"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      <Image
                        src={project.screenshotUrl}
                        alt={project.title}
                        width={800}
                        height={450}
                        className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: "var(--accent-soft)",
                          color: "var(--accent-primary)",
                        }}
                      >
                        {project.category}
                      </span>
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                          <Sparkles className="h-3 w-3" />
                          Featured
                        </span>
                      )}
                      {project.source === "github" && (
                        <span
                          className="font-mono-tech inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px]"
                          style={{
                            borderColor: "var(--border-subtle)",
                            color: "var(--text-muted)",
                          }}
                        >
                          <GithubIcon className="h-3 w-3" />
                          Live GitHub
                        </span>
                      )}
                    </div>
                    <span
                      className="font-mono-tech text-xs"
                      style={{ color: "var(--text-subtle)" }}
                    >
                      {project.year}
                    </span>
                  </div>

                  <h3 className="font-display mt-3 text-xl font-bold leading-snug">
                    {project.title}
                  </h3>

                  <p
                    className="mt-2 text-sm leading-relaxed"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {project.summary}
                  </p>

                  {project.highlights.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {project.highlights.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2 text-[13px] leading-relaxed"
                          style={{ color: "var(--text-muted)" }}
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: "var(--accent-primary)" }}
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-tech rounded-md border px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          borderColor: "var(--border-subtle)",
                          backgroundColor: "var(--bg-surface)",
                          color: "var(--text-muted)",
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors hover:opacity-85"
                          style={{
                            borderColor: "var(--border-subtle)",
                            backgroundColor: "var(--bg-surface)",
                            color: "var(--text-primary)",
                          }}
                        >
                          <GithubIcon className="h-3.5 w-3.5" />
                          <span>GitHub</span>
                        </a>
                      )}
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                          style={{ backgroundColor: "var(--accent-primary)" }}
                        >
                          <span>Live Demo</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    {project.source === "github" && (
                      <div
                        className="font-mono-tech flex items-center gap-3 text-[11px]"
                        style={{ color: "var(--text-subtle)" }}
                      >
                        {project.githubLanguage && <span>{project.githubLanguage}</span>}
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3 w-3 text-amber-500" />
                          {project.githubStars}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitFork className="h-3 w-3" />
                          {project.githubForks}
                        </span>
                        {project.githubUpdatedAt && (
                          <span>
                            Updated{" "}
                            {new Date(project.githubUpdatedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
