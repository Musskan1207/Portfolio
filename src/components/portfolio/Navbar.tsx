"use client";

import { ArrowUpRight, Menu, ShieldCheck, X } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/icons/BrandIcons";
import Link from "next/link";
import { useState } from "react";
import type { ProfileData, VisibleSections } from "@/lib/types";

interface NavbarProps {
  profile: ProfileData;
  visibleSections: VisibleSections;
  isDark: boolean;
}

export function Navbar({ profile, visibleSections, isDark }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    visibleSections.projects && { label: "Projects", href: "#projects" },
    visibleSections.experience && { label: "Experience", href: "#experience" },
    visibleSections.skills && { label: "Skills", href: "#skills" },
    (visibleSections.education || visibleSections.certifications) && {
      label: "Credentials",
      href: "#credentials",
    },
    visibleSections.contact && { label: "Contact", href: "#contact" },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-xl transition-colors"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: isDark
          ? "rgba(11, 17, 32, 0.82)"
          : "rgba(250, 250, 250, 0.84)",
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <a href="#top" className="group flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white shadow-sm transition-transform group-hover:scale-105"
            style={{
              background:
                "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
            }}
          >
            MK
          </span>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-tight">
              {profile.name}
            </div>
            <div
              className="font-mono-tech text-[11px]"
              style={{ color: "var(--text-muted)" }}
            >
              AI &amp; RAG Systems
            </div>
          </div>
        </a>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: "var(--text-muted)" }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="hidden h-8 w-8 items-center justify-center rounded-lg border transition-colors sm:inline-flex"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--card-surface)",
              color: "var(--text-muted)",
            }}
          >
            <GithubIcon className="h-4 w-4" />
          </a>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="hidden h-8 w-8 items-center justify-center rounded-lg border transition-colors sm:inline-flex"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--card-surface)",
              color: "var(--text-muted)",
            }}
          >
            <LinkedinIcon className="h-4 w-4" />
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all hover:opacity-90"
            style={{
              borderColor: "var(--accent-border)",
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent-primary)",
            }}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin CMS</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border md:hidden"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--card-surface)",
            }}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="border-t px-4 py-3 md:hidden"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--card-surface)",
          }}
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
