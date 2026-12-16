"use client";

import { motion } from "framer-motion";
import {
  Award,
  Briefcase,
  Cpu,
  ExternalLink,
  GraduationCap,
  Users,
} from "lucide-react";
import { getCardClassName } from "@/lib/theme-utils";
import type {
  CardStyle,
  CertificationData,
  EducationData,
  ExperienceData,
  LeadershipData,
  SkillCategoryData,
  VisibleSections,
} from "@/lib/types";

interface CvSectionsProps {
  experiences: ExperienceData[];
  skills: SkillCategoryData[];
  education: EducationData[];
  certifications: CertificationData[];
  leadership: LeadershipData[];
  visibleSections: VisibleSections;
  cardStyle: CardStyle;
  isDark: boolean;
}

export function CvSections({
  experiences,
  skills,
  education,
  certifications,
  leadership,
  visibleSections,
  cardStyle,
  isDark,
}: CvSectionsProps) {
  const cardCls = getCardClassName(cardStyle, isDark);

  return (
    <>
      {/* Experience Timeline */}
      {visibleSections.experience && experiences.length > 0 && (
        <section
          id="experience"
          className="border-t py-16 sm:py-20"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div
              className="font-mono-tech inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest"
              style={{ color: "var(--accent-primary)" }}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>Experience &amp; Hackathons</span>
            </div>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight">
              Applied AI Engineering &amp; Sprint Leadership
            </h2>

            <div className="mt-8 space-y-5">
              {experiences.map((exp, idx) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className={`rounded-2xl p-6 ${cardCls}`}
                  style={{ backgroundColor: "var(--card-surface)" }}
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="font-display text-lg font-bold">{exp.role}</h3>
                      <p className="text-sm font-medium" style={{ color: "var(--accent-primary)" }}>
                        {exp.organization}
                        {exp.location ? ` • ${exp.location}` : ""}
                      </p>
                    </div>
                    <span
                      className="font-mono-tech w-fit rounded-full border px-3 py-1 text-xs font-medium"
                      style={{
                        borderColor: "var(--border-subtle)",
                        backgroundColor: "var(--bg-surface)",
                        color: "var(--text-muted)",
                      }}
                    >
                      {exp.period}
                    </span>
                  </div>

                  {exp.description && (
                    <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>
                      {exp.description}
                    </p>
                  )}

                  {exp.highlights.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {exp.highlights.map((h, hIdx) => (
                        <li
                          key={hIdx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed"
                          style={{ color: "var(--text-muted)" }}
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: "var(--accent-secondary)" }}
                          />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categorized Skills Matrix */}
      {visibleSections.skills && skills.length > 0 && (
        <section
          id="skills"
          className="border-t py-16 sm:py-20"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div
              className="font-mono-tech inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest"
              style={{ color: "var(--accent-primary)" }}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Technical Matrix</span>
            </div>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight">
              Skills, Retrieval Stack &amp; Tooling
            </h2>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {skills.map((cat) => (
                <div
                  key={cat.id}
                  className={`rounded-2xl p-6 ${cardCls}`}
                  style={{ backgroundColor: "var(--card-surface)" }}
                >
                  <h3 className="font-display text-base font-bold">{cat.category}</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {cat.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                        style={{
                          borderColor: "var(--border-subtle)",
                          backgroundColor: "var(--bg-surface)",
                          color: "var(--text-primary)",
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Education & Certifications */}
      {(visibleSections.education || visibleSections.certifications) && (
        <section
          id="credentials"
          className="border-t py-16 sm:py-20"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-12">
              {visibleSections.education && education.length > 0 && (
                <div className={visibleSections.certifications ? "lg:col-span-5" : "lg:col-span-12"}>
                  <div
                    className="font-mono-tech inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>Academic Foundation</span>
                  </div>
                  <h2 className="font-display mt-2 text-2xl font-bold tracking-tight">
                    Education
                  </h2>
                  <div className="mt-6 space-y-4">
                    {education.map((edu) => (
                      <div
                        key={edu.id}
                        className={`rounded-2xl p-5 ${cardCls}`}
                        style={{ backgroundColor: "var(--card-surface)" }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-bold">{edu.degree}</h3>
                          <span
                            className="font-mono-tech shrink-0 text-xs"
                            style={{ color: "var(--accent-primary)" }}
                          >
                            {edu.period}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                          {edu.institution}
                        </p>
                        {edu.scoreOrDetails && (
                          <p
                            className="mt-2 text-xs leading-relaxed"
                            style={{ color: "var(--text-subtle)" }}
                          >
                            {edu.scoreOrDetails}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {visibleSections.certifications && certifications.length > 0 && (
                <div className={visibleSections.education ? "lg:col-span-7" : "lg:col-span-12"}>
                  <div
                    className="font-mono-tech inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    <Award className="h-3.5 w-3.5" />
                    <span>Verified Credentials</span>
                  </div>
                  <h2 className="font-display mt-2 text-2xl font-bold tracking-tight">
                    Certifications
                  </h2>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {certifications.map((cert) => (
                      <div
                        key={cert.id}
                        className={`flex flex-col justify-between rounded-2xl p-5 ${cardCls}`}
                        style={{ backgroundColor: "var(--card-surface)" }}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                              style={{
                                backgroundColor: "var(--accent-soft)",
                                color: "var(--accent-primary)",
                              }}
                            >
                              {cert.badgeLabel}
                            </span>
                            <span
                              className="font-mono-tech text-xs"
                              style={{ color: "var(--text-subtle)" }}
                            >
                              {cert.year}
                            </span>
                          </div>
                          <h3 className="font-display mt-3 text-sm font-bold leading-snug">
                            {cert.title}
                          </h3>
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                            {cert.issuer}
                          </span>
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                              style={{ color: "var(--accent-primary)" }}
                            >
                              <span>Verify</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Leadership & Extracurriculars */}
      {visibleSections.leadership && leadership.length > 0 && (
        <section
          id="leadership"
          className="border-t py-16 sm:py-20"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div
              className="font-mono-tech inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest"
              style={{ color: "var(--accent-primary)" }}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Leadership &amp; Community</span>
            </div>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight">
              Institutional Leadership &amp; Outreach
            </h2>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {leadership.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl p-6 ${cardCls}`}
                  style={{ backgroundColor: "var(--card-surface)" }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-bold">{item.role}</h3>
                      <p className="text-sm font-medium" style={{ color: "var(--accent-primary)" }}>
                        {item.organization}
                      </p>
                    </div>
                    <span
                      className="font-mono-tech rounded-full border px-2.5 py-0.5 text-xs"
                      style={{
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-muted)",
                      }}
                    >
                      {item.period}
                    </span>
                  </div>
                  {item.description && (
                    <p
                      className="mt-3 text-sm leading-relaxed"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
