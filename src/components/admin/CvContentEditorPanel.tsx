"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import type { PortfolioSnapshot } from "@/lib/types";

interface CvContentEditorPanelProps {
  snapshot: PortfolioSnapshot;
  onRefresh: () => void;
}

type SubTab =
  | "profile"
  | "experience"
  | "skills"
  | "education"
  | "certifications"
  | "leadership";

export function CvContentEditorPanel({
  snapshot,
  onRefresh,
}: CvContentEditorPanelProps) {
  const [subTab, setSubTab] = useState<SubTab>("profile");
  const [profile, setProfile] = useState(snapshot.profile);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  // Quick Add states
  const [newExp, setNewExp] = useState({
    role: "",
    organization: "",
    location: "",
    period: "",
    description: "",
    highlights: "",
    sortOrder: snapshot.experiences.length + 1,
  });
  const [newSkill, setNewSkill] = useState({
    category: "",
    items: "",
    sortOrder: snapshot.skills.length + 1,
  });
  const [newEdu, setNewEdu] = useState({
    degree: "",
    institution: "",
    location: "",
    period: "",
    scoreOrDetails: "",
    sortOrder: snapshot.education.length + 1,
  });
  const [newCert, setNewCert] = useState({
    title: "",
    issuer: "",
    year: "2026",
    credentialUrl: "",
    badgeLabel: "Verified",
    sortOrder: snapshot.certifications.length + 1,
  });
  const [newLead, setNewLead] = useState({
    role: "",
    organization: "",
    period: "",
    description: "",
    sortOrder: snapshot.leadership.length + 1,
  });

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  async function saveProfile() {
    setSaving(true);
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: profile.name,
        headline: profile.headline,
        roleBadge: profile.roleBadge,
        location: profile.location,
        email: profile.email,
        phone: profile.phone,
        summary: profile.summary,
        githubUrl: profile.githubUrl,
        linkedinUrl: profile.linkedinUrl,
        resumeUrl: profile.resumeUrl,
        availabilityText: profile.availabilityText,
      }),
    });
    setSaving(false);
    if (res.ok) {
      flash("Profile details saved.");
      onRefresh();
    } else {
      flash("Error saving profile.");
    }
  }

  async function saveSectionItem(section: string, payload: unknown) {
    const res = await fetch(`/api/admin/sections/${section}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      flash("Saved entry.");
      onRefresh();
    }
  }

  async function deleteSectionItem(section: string, id: string) {
    if (!confirm("Delete this entry?")) return;
    const res = await fetch(`/api/admin/sections/${section}?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      flash("Deleted entry.");
      onRefresh();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          CV, Profile &amp; Sections Editor
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Full CRUD control over Muskan Kumari&apos;s bio, resume URL, experience,
          skills, education, certifications, and leadership.
        </p>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {toast}
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["profile", "Profile & Resume"],
            ["experience", "Experience"],
            ["skills", "Skills Matrix"],
            ["education", "Education"],
            ["certifications", "Certifications"],
            ["leadership", "Leadership"],
          ] as [SubTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
              subTab === id
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Profile Editor */}
      {subTab === "profile" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["name", "Full Name"],
                ["roleBadge", "Animated Hero Role Badge"],
                ["headline", "Headline / Role"],
                ["location", "Location"],
                ["email", "Contact Email"],
                ["phone", "Phone Number"],
                ["githubUrl", "GitHub URL"],
                ["linkedinUrl", "LinkedIn URL"],
                ["resumeUrl", "Downloadable Resume URL (or /api/resume)"],
                ["availabilityText", "Availability / Focus Note"],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {label}
                </label>
                <input
                  value={profile[field]}
                  onChange={(e) =>
                    setProfile({ ...profile, [field]: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
            ))}

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Professional Summary
              </label>
              <textarea
                rows={4}
                value={profile.summary}
                onChange={(e) =>
                  setProfile({ ...profile, summary: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={saveProfile}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Saving..." : "Save Profile Changes"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Experience */}
      {subTab === "experience" && (
        <div className="space-y-4">
          {snapshot.experiences.map((exp) => (
            <div
              key={exp.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="font-bold">{exp.role}</div>
                <div className="text-xs text-blue-600">
                  {exp.organization} • {exp.period}
                </div>
                <ul className="mt-2 list-disc pl-4 text-xs text-slate-600">
                  {exp.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => deleteSectionItem("experience", exp.id)}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold">Add Experience</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Role / Title"
                value={newExp.role}
                onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Organization"
                value={newExp.organization}
                onChange={(e) =>
                  setNewExp({ ...newExp, organization: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Location"
                value={newExp.location}
                onChange={(e) => setNewExp({ ...newExp, location: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Period (e.g. Apr 2026)"
                value={newExp.period}
                onChange={(e) => setNewExp({ ...newExp, period: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Highlights (one bullet per line)"
                value={newExp.highlights}
                onChange={(e) =>
                  setNewExp({ ...newExp, highlights: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!newExp.role || !newExp.organization) return;
                void saveSectionItem("experience", {
                  ...newExp,
                  highlights: newExp.highlights
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                });
                setNewExp({
                  role: "",
                  organization: "",
                  location: "",
                  period: "",
                  description: "",
                  highlights: "",
                  sortOrder: snapshot.experiences.length + 2,
                });
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Experience
            </button>
          </div>
        </div>
      )}

      {/* Skills */}
      {subTab === "skills" && (
        <div className="space-y-4">
          {snapshot.skills.map((cat) => (
            <div
              key={cat.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="font-bold">{cat.category}</div>
                <div className="mt-1 text-xs text-slate-600">
                  {cat.items.join(" • ")}
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteSectionItem("skills", cat.id)}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold">Add Skill Category</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Category Name"
                value={newSkill.category}
                onChange={(e) =>
                  setNewSkill({ ...newSkill, category: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Skills (comma-separated)"
                value={newSkill.items}
                onChange={(e) => setNewSkill({ ...newSkill, items: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!newSkill.category) return;
                void saveSectionItem("skills", {
                  category: newSkill.category,
                  items: newSkill.items
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  sortOrder: newSkill.sortOrder,
                });
                setNewSkill({
                  category: "",
                  items: "",
                  sortOrder: snapshot.skills.length + 2,
                });
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Skill Group
            </button>
          </div>
        </div>
      )}

      {/* Education */}
      {subTab === "education" && (
        <div className="space-y-4">
          {snapshot.education.map((edu) => (
            <div
              key={edu.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="font-bold">{edu.degree}</div>
                <div className="text-xs text-slate-600">
                  {edu.institution} • {edu.period}
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteSectionItem("education", edu.id)}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold">Add Education</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Degree / Program"
                value={newEdu.degree}
                onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Institution"
                value={newEdu.institution}
                onChange={(e) =>
                  setNewEdu({ ...newEdu, institution: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Period (e.g. 2024 – Present)"
                value={newEdu.period}
                onChange={(e) => setNewEdu({ ...newEdu, period: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Coursework / Score"
                value={newEdu.scoreOrDetails}
                onChange={(e) =>
                  setNewEdu({ ...newEdu, scoreOrDetails: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!newEdu.degree || !newEdu.institution) return;
                void saveSectionItem("education", newEdu);
                setNewEdu({
                  degree: "",
                  institution: "",
                  location: "",
                  period: "",
                  scoreOrDetails: "",
                  sortOrder: snapshot.education.length + 2,
                });
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Education
            </button>
          </div>
        </div>
      )}

      {/* Certifications */}
      {subTab === "certifications" && (
        <div className="space-y-4">
          {snapshot.certifications.map((c) => (
            <div
              key={c.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="font-bold">{c.title}</div>
                <div className="text-xs text-slate-600">
                  {c.issuer} ({c.year}) • {c.badgeLabel}
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteSectionItem("certifications", c.id)}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold">Add Certification</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Certificate Title"
                value={newCert.title}
                onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Issuer (e.g. IBM SkillsBuild)"
                value={newCert.issuer}
                onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Year"
                value={newCert.year}
                onChange={(e) => setNewCert({ ...newCert, year: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Credential URL (optional)"
                value={newCert.credentialUrl}
                onChange={(e) =>
                  setNewCert({ ...newCert, credentialUrl: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!newCert.title || !newCert.issuer) return;
                void saveSectionItem("certifications", {
                  ...newCert,
                  credentialUrl: newCert.credentialUrl || null,
                });
                setNewCert({
                  title: "",
                  issuer: "",
                  year: "2026",
                  credentialUrl: "",
                  badgeLabel: "Verified",
                  sortOrder: snapshot.certifications.length + 2,
                });
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Certification
            </button>
          </div>
        </div>
      )}

      {/* Leadership */}
      {subTab === "leadership" && (
        <div className="space-y-4">
          {snapshot.leadership.map((l) => (
            <div
              key={l.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="font-bold">{l.role}</div>
                <div className="text-xs text-slate-600">
                  {l.organization} ({l.period})
                </div>
                <p className="mt-1 text-xs text-slate-500">{l.description}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteSectionItem("leadership", l.id)}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold">Add Leadership / Extracurricular</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Role"
                value={newLead.role}
                onChange={(e) => setNewLead({ ...newLead, role: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Organization / Focus"
                value={newLead.organization}
                onChange={(e) =>
                  setNewLead({ ...newLead, organization: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Period"
                value={newLead.period}
                onChange={(e) => setNewLead({ ...newLead, period: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Description"
                value={newLead.description}
                onChange={(e) =>
                  setNewLead({ ...newLead, description: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!newLead.role || !newLead.organization) return;
                void saveSectionItem("leadership", newLead);
                setNewLead({
                  role: "",
                  organization: "",
                  period: "",
                  description: "",
                  sortOrder: snapshot.leadership.length + 2,
                });
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Leadership Role
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
