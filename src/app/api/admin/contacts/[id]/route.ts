// src/app/api/admin/contacts/[id]/route.ts
import { NextResponse } from "next/server";
import { ContactStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      status?: ContactStatus;
      adminNotes?: string;
    };

    const data: { status?: ContactStatus; adminNotes?: string } = {};
    if (
      body.status &&
      Object.values(ContactStatus).includes(body.status as ContactStatus)
    ) {
      data.status = body.status;
    }
    if (typeof body.adminNotes === "string") {
      data.adminNotes = body.adminNotes;
    }

    const contact = await prisma.contactSubmission.update({
      where: { id },
      data,
    });

    return NextResponse.json({ contact });
  } catch (err) {
    console.error("PATCH /api/admin/contacts/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update contact submission." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    await prisma.contactSubmission.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/contacts/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete contact submission." },
      { status: 500 },
    );
  }
}
