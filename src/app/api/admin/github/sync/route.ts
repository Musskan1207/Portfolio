import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/api-guard";
import { syncGithubRepositories } from "@/lib/github-sync";
import {
  getPortfolioSnapshot,
  listGithubSyncLogs,
  updateGithubSyncConfig,
} from "@/lib/store";

const configSchema = z.object({
  githubUsername: z.string().trim().min(1).max(80).optional(),
  autoSyncEnabled: z.boolean().optional(),
  syncIntervalMinutes: z.number().int().min(5).max(1440).optional(),
  includeForks: z.boolean().optional(),
  excludedRepos: z.array(z.string().trim()).optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const [snapshot, logs] = await Promise.all([
    getPortfolioSnapshot({ includeUnpublished: true }),
    listGithubSyncLogs(15),
  ]);
  return NextResponse.json({
    config: snapshot.githubConfig,
    logs,
    tokenConfigured: Boolean(process.env.GITHUB_TOKEN?.trim()),
  });
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = configSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid sync configuration" },
        { status: 400 }
      );
    }
    const updated = await updateGithubSyncConfig(parsed.data);
    revalidatePath("/");
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update GitHub sync config" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  let usernameOverride: string | undefined;
  try {
    const body = (await req.json()) as { githubUsername?: string };
    if (body?.githubUsername) usernameOverride = body.githubUsername;
  } catch {
    // empty POST body is valid
  }

  const result = await syncGithubRepositories({ usernameOverride });
  revalidatePath("/");
  return NextResponse.json(result, {
    status: result.status === "success" ? 200 : 502,
  });
}
