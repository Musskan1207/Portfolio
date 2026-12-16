import { PortfolioClient } from "@/components/portfolio/PortfolioClient";
import { maybeAutoSyncGithub } from "@/lib/github-sync";
import { getPortfolioSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await maybeAutoSyncGithub();
  const snapshot = await getPortfolioSnapshot({ includeUnpublished: false });
  return <PortfolioClient data={snapshot} />;
}
