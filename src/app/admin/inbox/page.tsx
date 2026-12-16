import { redirect } from "next/navigation";
import { InboxClient } from "@/components/admin/InboxClient";
import { getAdminSession } from "@/lib/auth";
import { getPortfolioSnapshot, listInboxMessages } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminInboxPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [messages, snapshot] = await Promise.all([
    listInboxMessages(),
    getPortfolioSnapshot({ includeUnpublished: true }),
  ]);

  return (
    <InboxClient
      initialMessages={messages}
      storageDriver={snapshot.storageDriver}
      adminEmail={session.email}
    />
  );
}
