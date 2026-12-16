"use client";

import { motion } from "framer-motion";
import {
  ArrowDownRight,
  Cpu,
  FileText,
  GitFork,
  Mail,
  MapPin,
  Sparkles,
  Star,
} from "lucide-react";
import Link from "next/link";
import { GithubIcon } from "@/components/icons/BrandIcons";
import { getCardClassName } from "@/lib/theme-utils";
import type {
  CardStyle,
  GithubSyncConfigData,
  ProfileData,
  ProjectData,
} from "@/lib/types";

interface HeroSectionProps {
  profile: ProfileData;
  githubConfig: GithubSyncConfigData;
  projects: ProjectData[];
  cardStyle: CardStyle;
  isDark: boolean;
}

export function HeroSection({
  profile,
  githubConfig,
  projects,
  cardStyle,
  isDark,
}: HeroSectionProps) {
  const cardCls = getCardClassName(cardStyle, isDark);
  const syncedCount = projects.filter((p) => p.source === "github").length;
  const featuredCount = projects.filter((p) => p.featured).length;
  const displayRepoCount =
    githubConfig.totalPublicRepos > 0 ? githubConfig.totalPublicRepos : syncedCount;

  return (
    <section id="top" className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
      {/* Subtle architectural grid backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: isDark
            ? "radial-gradient(circle at 15% 15%, rgba(56,189,248,0.14), transparent 42%), radial-gradient(circle at 85% 20%, rgba(129,140,248,0.12), transparent 40%)"
            : "radial-gradient(circle at 12% 18%, rgba(37,99,235,0.08), transparent 42%), radial-gradient(circle at 88% 15%, rgba(14,165,233,0.08), transparent 38%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-8"
          >
            {/* Animated Role Pill */}
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wide"
                style={{
                  borderColor: "var(--accent-border)",
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent-primary)",
                }}
              >
                <span className="relative flex h-2 w-2">
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                    style={{ backgroundColor: "var(--accent-primary)" }}
                  />
                  <span
                    className="relative inline-flex h-2 w-2 rounded-full"
                    style={{ backgroundColor: "var(--accent-primary)" }}
                  />
                </span>
                <Sparkles className="h-3.5 w-3.5" />
                <span>{profile.roleBadge}</span>
              </span>

              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--card-surface)",
                  color: "var(--text-muted)",
                }}
              >
                <MapPin className="h-3.5 w-3.5" />
                {profile.location}
              </span>
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              {profile.name}
            </h1>
            <p
              className="font-serif-accent mt-3 text-xl sm:text-2xl"
              style={{ color: "var(--accent-primary)" }}
            >
              {profile.headline}
            </p>

            <p
              className="mt-5 max-w-2xl text-[15.5px] leading-relaxed sm:text-base"
              style={{ color: "var(--text-muted)" }}
            >
              {profile.summary}
            </p>

            {/* Primary CTA Row */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
                style={{
                  background:
                    "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
                }}
              >
                <span>View AI Projects</span>
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <Link
                href={profile.resumeUrl || "/resume"}
                target={profile.resumeUrl?.startsWith("http") ? "_blank" : undefined}
                className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--card-surface)",
                  color: "var(--text-primary)",
                }}
              >
                <FileText className="h-4 w-4" style={{ color: "var(--accent-primary)" }} />
                <span>Download Resume</span>
              </Link>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--surface-soft)",
                  color: "var(--text-primary)",
                }}
              >
                <Mail className="h-4 w-4" />
                <span>Contact Me</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Live GitHub Telemetry + Systems Snapshot Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-4"
          >
            <div
              className={`rounded-2xl p-5 sm:p-6 ${cardCls}`}
              style={{ backgroundColor: "var(--card-surface)" }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      color: "var(--accent-primary)",
                    }}
                  >
                    <GithubIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider opacity-70">
                      GitHub Live Telemetry
                    </div>
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono-tech text-sm font-semibold hover:underline"
                      style={{ color: "var(--accent-primary)" }}
                    >
                      @{githubConfig.githubUsername}
                    </a>
                  </div>
                </div>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    color: "var(--accent-primary)",
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Synced
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2.5">
                <div
                  className="rounded-xl border p-3 text-center"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: "var(--bg-surface)",
                  }}
                >
                  <div className="font-mono-tech text-lg font-bold">
                    {displayRepoCount}
                  </div>
                  <div
                    className="mt-0.5 text-[11px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Public Repos
                  </div>
                </div>
                <div
                  className="rounded-xl border p-3 text-center"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: "var(--bg-surface)",
                  }}
                >
                  <div className="font-mono-tech flex items-center justify-center gap-1 text-lg font-bold">
                    <Star className="h-3.5 w-3.5 text-amber-500" />
                    {githubConfig.totalStars}
                  </div>
                  <div
                    className="mt-0.5 text-[11px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Total Stars
                  </div>
                </div>
                <div
                  className="rounded-xl border p-3 text-center"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: "var(--bg-surface)",
                  }}
                >
                  <div className="font-mono-tech flex items-center justify-center gap-1 text-lg font-bold">
                    <GitFork className="h-3.5 w-3.5" style={{ color: "var(--accent-secondary)" }} />
                    {featuredCount}
                  </div>
                  <div
                    className="mt-0.5 text-[11px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Case Studies
                  </div>
                </div>
              </div>

              <div
                className="mt-4 rounded-xl border p-3.5"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface)",
                }}
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Cpu className="h-3.5 w-3.5" style={{ color: "var(--accent-primary)" }} />
                  <span>Current Focus</span>
                </div>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ color: "var(--text-muted)" }}
                >
                  {profile.availabilityText}
                </p>
              </div>

              <div
                className="mt-3 flex items-center justify-between text-[11px]"
                style={{ color: "var(--text-subtle)" }}
              >
                <span>
                  Last GitHub sync:{" "}
                  {githubConfig.lastSyncAt
                    ? new Date(githubConfig.lastSyncAt).toLocaleDateString()
                    : "Ready"}
                </span>
                <a href="#projects" className="font-semibold hover:underline">
                  Explore repos →
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
