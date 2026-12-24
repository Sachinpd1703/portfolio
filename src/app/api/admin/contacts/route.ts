// src/app/api/admin/contacts/route.ts
import { NextResponse } from "next/server";
import { ContactStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");

    const where =
      statusParam &&
      Object.values(ContactStatus).includes(statusParam as ContactStatus)
        ? { status: statusParam as ContactStatus }
        : undefined;

    const contacts = await prisma.contactSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ contacts });
  } catch (err) {
    console.error("GET /api/admin/contacts error:", err);
    return NextResponse.json(
      { error: "Failed to load contact submissions." },
      { status: 500 },
    );
  }
}
