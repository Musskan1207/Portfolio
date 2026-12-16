import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/api-guard";
import { createProject, getPortfolioSnapshot } from "@/lib/store";

const createProjectSchema = z.object({
  title: z.string().trim().min(2).max(160),
  year: z.string().trim().min(2).max(20).default("2026"),
  category: z.string().trim().min(2).max(60).default("RAG & AI"),
  summary: z.string().trim().min(4).max(2000),
  highlights: z.array(z.string().trim().min(1)).default([]),
  techStack: z.array(z.string().trim().min(1)).default([]),
  githubUrl: z.string().trim().nullable().optional(),
  demoUrl: z.string().trim().nullable().optional(),
  screenshotUrl: z.string().trim().nullable().optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sortOrder: z.number().int().default(10),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;
  const snapshot = await getPortfolioSnapshot({ includeUnpublished: true });
  return NextResponse.json(snapshot.projects);
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project data" },
        { status: 400 }
      );
    }
    const created = await createProject({
      slug: parsed.data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
      title: parsed.data.title,
      year: parsed.data.year,
      category: parsed.data.category,
      summary: parsed.data.summary,
      highlights: parsed.data.highlights,
      techStack: parsed.data.techStack,
      githubUrl: parsed.data.githubUrl || null,
      demoUrl: parsed.data.demoUrl || null,
      screenshotUrl: parsed.data.screenshotUrl || null,
      featured: parsed.data.featured,
      published: parsed.data.published,
      sortOrder: parsed.data.sortOrder,
      source: "manual",
      customTitleOverride: null,
      customSummaryOverride: null,
    });
    revalidatePath("/");
    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
