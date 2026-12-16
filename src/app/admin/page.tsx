import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type { AdminTab } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth";
import { getAdminOverviewStats, getPortfolioSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const sp = await searchParams;
  const rawTab = sp.tab || "overview";
  const allowed: AdminTab[] = ["overview", "theme", "github", "projects", "content"];
  const initialTab: AdminTab = allowed.includes(rawTab as AdminTab)
    ? (rawTab as AdminTab)
    : "overview";

  const [overview, snapshot] = await Promise.all([
    getAdminOverviewStats(),
    getPortfolioSnapshot({ includeUnpublished: true }),
  ]);

  return (
    <AdminDashboardClient
      initialTab={initialTab}
      initialOverview={overview}
      initialSnapshot={snapshot}
      adminEmail={session.email}
    />
  );
}
