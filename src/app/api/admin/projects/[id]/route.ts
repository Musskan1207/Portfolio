import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/api-guard";
import { deleteProject, updateProject } from "@/lib/store";

const patchProjectSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  year: z.string().trim().max(20).optional(),
  category: z.string().trim().max(60).optional(),
  summary: z.string().trim().max(2000).optional(),
  highlights: z.array(z.string().trim()).optional(),
  techStack: z.array(z.string().trim()).optional(),
  githubUrl: z.string().trim().nullable().optional(),
  demoUrl: z.string().trim().nullable().optional(),
  screenshotUrl: z.string().trim().nullable().optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  customTitleOverride: z.string().trim().nullable().optional(),
  customSummaryOverride: z.string().trim().nullable().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project update" },
        { status: 400 }
      );
    }
    const updated = await updateProject(id, parsed.data);
    revalidatePath("/");
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await deleteProject(id);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
