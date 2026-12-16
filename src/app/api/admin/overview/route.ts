import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/api-guard";
import { getAdminOverviewStats, getPortfolioSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const [overview, snapshot] = await Promise.all([
    getAdminOverviewStats(),
    getPortfolioSnapshot({ includeUnpublished: true }),
  ]);

  return NextResponse.json({ overview, snapshot });
}
