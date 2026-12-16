import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/api-guard";
import { listInboxMessages } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;
  const messages = await listInboxMessages();
  return NextResponse.json(messages);
}
