import { NextResponse } from "next/server";
import { z } from "zod";
import { createInboxMessage } from "@/lib/store";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  subject: z.string().trim().min(2, "Please enter a subject").max(180),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid contact form input",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const created = await createInboxMessage(parsed.data);
    return NextResponse.json(
      {
        ok: true,
        id: created.id,
        message: "Thank you! Your message has been delivered to Muskan's CMS Inbox.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to save message right now. Please try again." },
      { status: 500 }
    );
  }
}
