import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/api-guard";
import { getPortfolioSnapshot, updateThemeSettings } from "@/lib/store";

const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a 6-digit hex color");

const themeSchema = z.object({
  preset: z.enum(["light", "ivory", "arctic", "dark"]).optional(),
  primaryAccent: hexColor.optional(),
  secondaryAccent: hexColor.optional(),
  backgroundSurface: hexColor.optional(),
  cardSurface: hexColor.optional(),
  textPrimary: hexColor.optional(),
  cardStyle: z.enum(["bordered", "elevated", "glass"]).optional(),
  fontPairing: z.enum(["editorial", "geometric", "technical"]).optional(),
  visibleSections: z
    .object({
      hero: z.boolean(),
      projects: z.boolean(),
      experience: z.boolean(),
      skills: z.boolean(),
      education: z.boolean(),
      certifications: z.boolean(),
      leadership: z.boolean(),
      contact: z.boolean(),
    })
    .partial()
    .optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;
  const snapshot = await getPortfolioSnapshot({ includeUnpublished: true });
  return NextResponse.json(snapshot.theme);
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = themeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid theme payload" },
        { status: 400 }
      );
    }
    const snapshot = await getPortfolioSnapshot({ includeUnpublished: true });
    const updated = await updateThemeSettings({
      ...parsed.data,
      visibleSections: parsed.data.visibleSections
        ? { ...snapshot.theme.visibleSections, ...parsed.data.visibleSections }
        : undefined,
    });
    revalidatePath("/");
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to save theme settings" }, { status: 500 });
  }
}
