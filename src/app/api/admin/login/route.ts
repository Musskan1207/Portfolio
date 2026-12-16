import { NextResponse } from "next/server";
import { z } from "zod";
import { getCookieOptions, signSessionToken } from "@/lib/auth";
import { verifyAdminCredentials } from "@/lib/store";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email and password." },
        { status: 400 }
      );
    }

    const user = await verifyAdminCredentials(parsed.data.email, parsed.data.password);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid admin credentials." },
        { status: 401 }
      );
    }

    const token = signSessionToken({ email: user.email, name: user.name });
    const res = NextResponse.json({ ok: true, user });
    const opts = getCookieOptions();
    res.cookies.set(opts.name, token, opts);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Authentication service error." },
      { status: 500 }
    );
  }
}
