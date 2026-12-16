"use client";

import Link from "next/link";
import {
  buildThemeCssVars,
  getFontPairingClass,
  isHexDark,
} from "@/lib/theme-utils";
import type { PortfolioSnapshot } from "@/lib/types";
import { ContactSection } from "./ContactSection";
import { CvSections } from "./CvSections";
import { HeroSection } from "./HeroSection";
import { Navbar } from "./Navbar";
import { ProjectsShowcase } from "./ProjectsShowcase";

export function PortfolioClient({ data }: { data: PortfolioSnapshot }) {
  const { theme, profile, projects, experiences, skills, education, certifications, leadership, githubConfig } =
    data;
  const isDark = theme.preset === "dark" || isHexDark(theme.backgroundSurface);
  const cssVars = buildThemeCssVars(theme);
  const fontClass = getFontPairingClass(theme.fontPairing);

  return (
    <div
      style={{
        ...cssVars,
        backgroundColor: "var(--bg-surface)",
        color: "var(--text-primary)",
      }}
      className={`min-h-screen transition-colors duration-300 ${fontClass} ${isDark ? "dark" : ""}`}
    >
      <Navbar profile={profile} visibleSections={theme.visibleSections} isDark={isDark} />

      <main>
        {theme.visibleSections.hero && (
          <HeroSection
            profile={profile}
            githubConfig={githubConfig}
            projects={projects}
            cardStyle={theme.cardStyle}
            isDark={isDark}
          />
        )}

        {theme.visibleSections.projects && (
          <ProjectsShowcase
            projects={projects}
            cardStyle={theme.cardStyle}
            isDark={isDark}
          />
        )}

        <CvSections
          experiences={experiences}
          skills={skills}
          education={education}
          certifications={certifications}
          leadership={leadership}
          visibleSections={theme.visibleSections}
          cardStyle={theme.cardStyle}
          isDark={isDark}
        />

        {theme.visibleSections.contact && (
          <ContactSection
            profile={profile}
            cardStyle={theme.cardStyle}
            isDark={isDark}
          />
        )}
      </main>

      <footer
        className="border-t py-8"
        style={{
          borderColor: "var(--border-subtle)",
          backgroundColor: "var(--card-surface)",
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6">
          <div style={{ color: "var(--text-muted)" }}>
            &copy; {new Date().getFullYear()} {profile.name}. Engineered with Next.js,
            Tailwind CSS &amp; SQL CMS.
          </div>
          <div className="flex items-center gap-4" style={{ color: "var(--text-muted)" }}>
            <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="hover:underline">
              GitHub
            </a>
            <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="hover:underline">
              LinkedIn
            </a>
            <Link href="/resume" className="hover:underline">
              Printable CV
            </Link>
            <Link href="/admin" className="font-semibold hover:underline" style={{ color: "var(--accent-primary)" }}>
              Admin CMS
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
