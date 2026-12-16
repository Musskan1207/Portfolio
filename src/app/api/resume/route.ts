import { NextResponse } from "next/server";
import { getPortfolioSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

function esc(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET() {
  const data = await getPortfolioSnapshot({ includeUnpublished: false });
  const { profile, projects, experiences, education, skills, certifications, leadership } = data;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${esc(profile.name)} — Resume</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; max-width: 840px; margin: 32px auto; padding: 0 24px; line-height: 1.5; font-size: 13.5px; }
    h1 { font-size: 26px; margin: 0 0 4px; letter-spacing: -0.02em; }
    .headline { font-size: 14px; color: #2563eb; font-weight: 600; margin-bottom: 6px; }
    .meta { font-size: 12.5px; color: #475569; margin-bottom: 18px; }
    h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #2563eb; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 18px 0 10px; }
    .item { margin-bottom: 12px; }
    .row { display: flex; justify-content: space-between; gap: 12px; font-weight: 600; }
    .sub { color: #475569; font-size: 12.5px; }
    ul { margin: 5px 0 0 18px; padding: 0; }
    li { margin-bottom: 3px; }
    .skills-grid { display: grid; grid-template-columns: 1fr; gap: 5px; }
    .print-bar { display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 16px; }
    .btn { background: #2563eb; color: #fff; border: none; padding: 7px 14px; border-radius: 6px; cursor: pointer; font-size: 12.5px; text-decoration: none; }
    @media print { .print-bar { display: none; } body { margin: 12px auto; } }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <h1>${esc(profile.name)}</h1>
  <div class="headline">${esc(profile.headline)}</div>
  <div class="meta">${esc(profile.location)} &bull; ${esc(profile.email)} &bull; ${esc(profile.phone)} &bull; ${esc(profile.githubUrl)} &bull; ${esc(profile.linkedinUrl)}</div>

  <h2>Summary</h2>
  <p>${esc(profile.summary)}</p>

  <h2>Featured AI &amp; Systems Projects</h2>
  ${projects
    .filter((p) => p.featured || p.source === "manual")
    .slice(0, 6)
    .map(
      (p) => `
    <div class="item">
      <div class="row"><span>${esc(p.title)}</span><span>${esc(p.year)}</span></div>
      <div class="sub">Tech: ${esc(p.techStack.join(", "))}</div>
      ${p.highlights.length > 0 ? `<ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : `<p>${esc(p.summary)}</p>`}
    </div>`
    )
    .join("")}

  <h2>Experience</h2>
  ${experiences
    .map(
      (e) => `
    <div class="item">
      <div class="row"><span>${esc(e.role)}</span><span>${esc(e.period)}</span></div>
      <div class="sub">${esc(e.organization)}${e.location ? ` • ${esc(e.location)}` : ""}</div>
      ${e.highlights.length > 0 ? `<ul>${e.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}
    </div>`
    )
    .join("")}

  <h2>Technical Skills</h2>
  <div class="skills-grid">
    ${skills
      .map(
        (s) =>
          `<div><strong>${esc(s.category)}:</strong> ${esc(s.items.join(", "))}</div>`
      )
      .join("")}
  </div>

  <h2>Education</h2>
  ${education
    .map(
      (ed) => `
    <div class="item">
      <div class="row"><span>${esc(ed.degree)}</span><span>${esc(ed.period)}</span></div>
      <div class="sub">${esc(ed.institution)}</div>
      ${ed.scoreOrDetails ? `<div class="sub">${esc(ed.scoreOrDetails)}</div>` : ""}
    </div>`
    )
    .join("")}

  <h2>Certifications</h2>
  <ul>
    ${certifications
      .map((c) => `<li><strong>${esc(c.title)}</strong> — ${esc(c.issuer)} (${esc(c.year)})</li>`)
      .join("")}
  </ul>

  <h2>Leadership &amp; Extracurriculars</h2>
  <ul>
    ${leadership
      .map(
        (l) =>
          `<li><strong>${esc(l.role)}</strong> — ${esc(l.organization)} (${esc(l.period)})</li>`
      )
      .join("")}
  </ul>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
