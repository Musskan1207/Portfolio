import { NextResponse } from "next/server";
import { maybeAutoSyncGithub } from "@/lib/github-sync";
import { getPortfolioSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  await maybeAutoSyncGithub();
  const snapshot = await getPortfolioSnapshot({ includeUnpublished: false });
  return NextResponse.json(snapshot, {
    headers: { "Cache-Control": "no-store" },
  });
}
