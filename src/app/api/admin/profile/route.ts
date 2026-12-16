import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/api-guard";
import { getPortfolioSnapshot, updateProfile } from "@/lib/store";

const profileSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  headline: z.string().trim().min(1).max(240).optional(),
  roleBadge: z.string().trim().min(1).max(160).optional(),
  location: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(3).max(40).optional(),
  summary: z.string().trim().min(10).max(4000).optional(),
  githubUrl: z.string().trim().url().optional(),
  linkedinUrl: z.string().trim().url().optional(),
  resumeUrl: z.string().trim().min(1).max(500).optional(),
  avatarUrl: z.string().trim().max(500).optional(),
  availabilityText: z.string().trim().max(240).optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;
  const snapshot = await getPortfolioSnapshot({ includeUnpublished: true });
  return NextResponse.json(snapshot.profile);
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }
    const updated = await updateProfile(parsed.data);
    revalidatePath("/");
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
