import { NextResponse } from "next/server";
import { getAdminSession, type AdminSessionPayload } from "./auth";

export async function requireAdminApi(): Promise<
  { session: AdminSessionPayload; error?: never } | { session?: never; error: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Unauthorized: Admin authentication required." },
        { status: 401 }
      ),
    };
  }
  return { session };
}
