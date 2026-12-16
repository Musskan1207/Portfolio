import {
  appendGithubSyncLog,
  getPortfolioSnapshot,
  updateGithubSyncConfig,
  updateProfile,
  upsertGithubSyncedProject,
} from "./store";

interface GitHubUserResponse {
  login: string;
  avatar_url?: string;
  public_repos: number;
  followers: number;
}

interface GitHubRepoResponse {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics?: string[];
  updated_at: string;
  pushed_at: string;
  created_at: string;
  fork: boolean;
  private: boolean;
  archived: boolean;
}

export interface GithubSyncResult {
  status: "success" | "error";
  addedCount: number;
  updatedCount: number;
  unchangedCount: number;
  message: string;
  details: string[];
  syncedAt: string;
}

function buildGithubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Muskan-Kumari-Portfolio-Sync/1.0",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function syncGithubRepositories(options?: {
  usernameOverride?: string;
}): Promise<GithubSyncResult> {
  const snapshot = await getPortfolioSnapshot({ includeUnpublished: true });
  const config = snapshot.githubConfig;
  const username = (
    options?.usernameOverride ||
    config.githubUsername ||
    process.env.GITHUB_USERNAME ||
    "Musskan1207"
  ).trim();

  const headers = buildGithubHeaders();
  const nowIso = new Date().toISOString();

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        cache: "no-store",
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100&type=owner`,
        {
          headers,
          cache: "no-store",
        }
      ),
    ]);

    if (!userRes.ok) {
      const errText = await userRes.text();
      throw new Error(`GitHub user lookup failed (${userRes.status}): ${errText.slice(0, 160)}`);
    }
    if (!reposRes.ok) {
      const errText = await reposRes.text();
      throw new Error(`GitHub repos fetch failed (${reposRes.status}): ${errText.slice(0, 160)}`);
    }

    const ghUser = (await userRes.json()) as GitHubUserResponse;
    const repos = (await reposRes.json()) as GitHubRepoResponse[];

    const excludedSet = new Set(config.excludedRepos.map((r) => r.trim().toLowerCase()));
    let addedCount = 0;
    let updatedCount = 0;
    let unchangedCount = 0;
    let totalStars = 0;
    const details: string[] = [];

    for (const repo of repos) {
      if (repo.private) continue;
      totalStars += repo.stargazers_count;

      if (repo.fork && !config.includeForks) {
        details.push(`Skipped fork: ${repo.name}`);
        continue;
      }
      if (
        excludedSet.has(repo.name.toLowerCase()) ||
        excludedSet.has(repo.full_name.toLowerCase())
      ) {
        details.push(`Excluded by filter: ${repo.name}`);
        continue;
      }

      const outcome = await upsertGithubSyncedProject({
        githubRepoId: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        htmlUrl: repo.html_url,
        homepage: repo.homepage,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language,
        topics: Array.isArray(repo.topics) ? repo.topics : [],
        updatedAt: repo.pushed_at || repo.updated_at,
        createdAt: repo.created_at,
        isFork: repo.fork,
      });

      if (outcome === "added") {
        addedCount++;
        details.push(`+ Added ${repo.name} (${repo.language || "Repo"}, ★ ${repo.stargazers_count})`);
      } else if (outcome === "updated") {
        updatedCount++;
        details.push(`~ Updated ${repo.name} (★ ${repo.stargazers_count}, forks ${repo.forks_count})`);
      } else {
        unchangedCount++;
      }
    }

    const message = `Synced ${username}: ${addedCount} added, ${updatedCount} updated, ${unchangedCount} unchanged`;

    await updateGithubSyncConfig({
      githubUsername: username,
      totalPublicRepos: ghUser.public_repos,
      totalStars,
      followers: ghUser.followers,
      lastSyncAt: nowIso,
      lastSyncStatus: "success",
      lastSyncMessage: message,
    });

    if (!snapshot.profile.avatarUrl && ghUser.avatar_url) {
      await updateProfile({ avatarUrl: ghUser.avatar_url });
    }

    await appendGithubSyncLog({
      status: "success",
      addedCount,
      updatedCount,
      unchangedCount,
      message,
      details: details.slice(0, 30),
    });

    return {
      status: "success",
      addedCount,
      updatedCount,
      unchangedCount,
      message,
      details,
      syncedAt: nowIso,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown GitHub synchronization error";
    await updateGithubSyncConfig({
      lastSyncAt: nowIso,
      lastSyncStatus: "error",
      lastSyncMessage: message,
    });
    await appendGithubSyncLog({
      status: "error",
      addedCount: 0,
      updatedCount: 0,
      unchangedCount: 0,
      message,
      details: [message],
    });
    return {
      status: "error",
      addedCount: 0,
      updatedCount: 0,
      unchangedCount: 0,
      message,
      details: [message],
      syncedAt: nowIso,
    };
  }
}

let inFlightAutoSync: Promise<void> | null = null;

export async function maybeAutoSyncGithub(): Promise<void> {
  try {
    const snapshot = await getPortfolioSnapshot();
    const { autoSyncEnabled, syncIntervalMinutes, lastSyncAt } = snapshot.githubConfig;
    if (!autoSyncEnabled) return;

    const intervalMs = Math.max(5, syncIntervalMinutes) * 60 * 1000;
    const lastMs = lastSyncAt ? new Date(lastSyncAt).getTime() : 0;
    if (Date.now() - lastMs < intervalMs) return;

    if (!inFlightAutoSync) {
      inFlightAutoSync = syncGithubRepositories()
        .then(() => undefined)
        .catch(() => undefined)
        .finally(() => {
          inFlightAutoSync = null;
        });
    }
    // Wait briefly (up to 1.5s) on first load, otherwise let it complete in background
    await Promise.race([
      inFlightAutoSync,
      new Promise<void>((resolve) => setTimeout(resolve, 1500)),
    ]);
  } catch {
    // Non-fatal on public page load
  }
}
