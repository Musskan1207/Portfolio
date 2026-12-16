import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/api-guard";
import {
  deleteCertification,
  deleteEducation,
  deleteExperience,
  deleteLeadership,
  deleteSkillCategory,
  getPortfolioSnapshot,
  upsertCertification,
  upsertEducation,
  upsertExperience,
  upsertLeadership,
  upsertSkillCategory,
} from "@/lib/store";

type SectionKey =
  | "experience"
  | "education"
  | "skills"
  | "certifications"
  | "leadership";

function isValidSection(s: string): s is SectionKey {
  return ["experience", "education", "skills", "certifications", "leadership"].includes(s);
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ section: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;
  const { section } = await context.params;
  if (!isValidSection(section)) {
    return NextResponse.json({ error: "Unknown CV section" }, { status: 400 });
  }
  const snap = await getPortfolioSnapshot({ includeUnpublished: true });
  const map = {
    experience: snap.experiences,
    education: snap.education,
    skills: snap.skills,
    certifications: snap.certifications,
    leadership: snap.leadership,
  };
  return NextResponse.json(map[section]);
}

export async function POST(
  req: Request,
  context: { params: Promise<{ section: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;
  const { section } = await context.params;
  if (!isValidSection(section)) {
    return NextResponse.json({ error: "Unknown CV section" }, { status: 400 });
  }

  try {
    const body = await req.json();
    switch (section) {
      case "experience":
        await upsertExperience(body);
        break;
      case "education":
        await upsertEducation(body);
        break;
      case "skills":
        await upsertSkillCategory(body);
        break;
      case "certifications":
        await upsertCertification(body);
        break;
      case "leadership":
        await upsertLeadership(body);
        break;
    }
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to save section item" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ section: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;
  const { section } = await context.params;
  if (!isValidSection(section)) {
    return NextResponse.json({ error: "Unknown CV section" }, { status: 400 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id query param" }, { status: 400 });
  }

  try {
    switch (section) {
      case "experience":
        await deleteExperience(id);
        break;
      case "education":
        await deleteEducation(id);
        break;
      case "skills":
        await deleteSkillCategory(id);
        break;
      case "certifications":
        await deleteCertification(id);
        break;
      case "leadership":
        await deleteLeadership(id);
        break;
    }
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }
}
