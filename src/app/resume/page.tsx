import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { getPortfolioSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ResumePage() {
  const data = await getPortfolioSnapshot({ includeUnpublished: false });
  const { profile, projects, experiences, education, skills, certifications, leadership } =
    data;

  return (
    <div className="min-h-screen bg-slate-100 py-8 text-slate-900 print:bg-white print:py-0">
      <div className="mx-auto mb-5 flex max-w-4xl items-center justify-between px-4 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>
        <a
          href="/api/resume"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Printer className="h-3.5 w-3.5" />
          Open Print / PDF View
        </a>
      </div>

      <article className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12 print:border-0 print:p-4 print:shadow-none">
        <header className="border-b border-slate-200 pb-5">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{profile.name}</h1>
          <p className="mt-1 text-sm font-semibold text-blue-600">{profile.headline}</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            <span>{profile.location}</span>
            <span>{profile.email}</span>
            <span>{profile.phone}</span>
            <span>{profile.githubUrl}</span>
            <span>{profile.linkedinUrl}</span>
          </div>
        </header>

        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">Summary</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{profile.summary}</p>
        </section>

        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Featured AI &amp; Systems Projects
          </h2>
          <div className="mt-3 space-y-4">
            {projects
              .filter((p) => p.featured || p.source === "manual")
              .slice(0, 6)
              .map((p) => (
                <div key={p.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
                    <span className="text-xs font-medium text-slate-500">{p.year}</span>
                  </div>
                  <p className="text-xs text-slate-500">Tech: {p.techStack.join(", ")}</p>
                  {p.highlights.length > 0 ? (
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700">
                      {p.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-slate-700">{p.summary}</p>
                  )}
                </div>
              ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Experience
          </h2>
          <div className="mt-3 space-y-3">
            {experiences.map((e) => (
              <div key={e.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{e.role}</h3>
                  <span className="text-xs text-slate-500">{e.period}</span>
                </div>
                <p className="text-xs text-slate-600">{e.organization}</p>
                {e.highlights.length > 0 && (
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700">
                    {e.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Technical Skills
          </h2>
          <div className="mt-2 space-y-1.5 text-xs text-slate-700">
            {skills.map((s) => (
              <div key={s.id}>
                <strong className="text-slate-900">{s.category}:</strong> {s.items.join(", ")}
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Education
            </h2>
            <div className="mt-2 space-y-2">
              {education.map((ed) => (
                <div key={ed.id} className="text-xs">
                  <div className="font-bold text-slate-900">{ed.degree}</div>
                  <div className="text-slate-600">
                    {ed.institution} ({ed.period})
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Certifications
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
              {certifications.map((c) => (
                <li key={c.id}>
                  <strong>{c.title}</strong> — {c.issuer} ({c.year})
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Leadership &amp; Extracurriculars
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {leadership.map((l) => (
              <li key={l.id}>
                <strong>{l.role}</strong> — {l.organization} ({l.period})
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
