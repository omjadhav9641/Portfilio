import { NextResponse } from "next/server";
import { getPortfolioContent } from "@/lib/content";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  honeypot?: unknown;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: ContactPayload;

  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const honeypot = typeof body.honeypot === "string" ? body.honeypot.trim() : "";
  if (honeypot.length > 0) {
    // Honeypot triggered by automated submission; ignore silently.
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  const fieldErrors: Record<string, string> = {};

  if (name.length < 2 || name.length > 100) {
    fieldErrors.name = "Please enter your name (2 to 100 characters).";
  }

  if (!EMAIL_REGEX.test(email) || email.length > 200) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (message.length < 10 || message.length > 1000) {
    fieldErrors.message = "Message must be between 10 and 1000 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { error: "Please fix the highlighted fields.", fieldErrors },
      { status: 400 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  let toEmail = process.env.CONTACT_TO_EMAIL?.trim() || "";
  if (!toEmail) {
    const content = await getPortfolioContent();
    toEmail = content.profile.email;
  }

  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "Om Jadhav Portfolio <onboarding@resend.dev>";

  if (!apiKey || !toEmail) {
    return NextResponse.json(
      {
        error:
          "Direct form delivery is not active yet because the server RESEND_API_KEY is not set. Use the email button below to send your message directly.",
        code: "ENV_MISSING",
      },
      { status: 503 }
    );
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `Portfolio inquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      }),
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => null)) as
        | { message?: string; name?: string }
        | null;
      console.error(
        `[contact] Resend API error (${res.status}):`,
        errBody?.message || res.statusText
      );
      return NextResponse.json(
        {
          error:
            "Unable to deliver your message right now. Please use the email button below.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      {
        error:
          "Network error while sending message. Please use the email button below.",
      },
      { status: 502 }
    );
  }
}
