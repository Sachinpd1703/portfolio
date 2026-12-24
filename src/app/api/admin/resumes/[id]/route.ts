// src/app/api/admin/resumes/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { deleteStorageObject } from "@/lib/supabaseStorage";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { isActive?: boolean };

    if (body.isActive) {
      const updated = await prisma.$transaction(async (tx) => {
        await tx.resumeVersion.updateMany({
          where: { isActive: true },
          data: { isActive: false },
        });
        return tx.resumeVersion.update({
          where: { id },
          data: { isActive: true },
        });
      });
      return NextResponse.json({ resume: updated });
    }

    const updated = await prisma.resumeVersion.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json({ resume: updated });
  } catch (err) {
    console.error("PATCH /api/admin/resumes/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update resume version." },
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
    const existing = await prisma.resumeVersion.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    await prisma.resumeVersion.delete({ where: { id } });

    try {
      await deleteStorageObject(existing.storageKey);
    } catch (storageErr) {
      console.warn("Storage cleanup warning:", storageErr);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/resumes/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete resume version." },
      { status: 500 },
    );
  }
}
