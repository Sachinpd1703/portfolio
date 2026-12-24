// src/app/api/contact/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      message?: string;
      website?: string;
    };

    // Honeypot check
    if (String(body.website ?? "").trim() !== "") {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const message = String(body.message ?? "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 },
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 },
      );
    }

    if (name.length > 120 || email.length > 160 || message.length > 4000) {
      return NextResponse.json(
        { error: "Input exceeds maximum allowed length." },
        { status: 400 },
      );
    }

    const submission = await prisma.contactSubmission.create({
      data: { name, email, message },
      select: { id: true, createdAt: true },
    });

    return NextResponse.json({ ok: true, id: submission.id }, { status: 201 });
  } catch (err) {
    console.error("Contact submission error:", err);
    return NextResponse.json(
      { error: "Failed to save contact message." },
      { status: 500 },
    );
  }
}
