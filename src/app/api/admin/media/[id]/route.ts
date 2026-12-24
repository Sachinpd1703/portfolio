// src/app/api/admin/media/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { deleteStorageObject } from "@/lib/supabaseStorage";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      slot?: string | null;
      title?: string;
      isActive?: boolean;
    };

    const asset = await prisma.$transaction(async (tx) => {
      if (body.slot) {
        await tx.mediaAsset.updateMany({
          where: { slot: body.slot, id: { not: id } },
          data: { slot: null },
        });
      }

      return tx.mediaAsset.update({
        where: { id },
        data: {
          ...(body.slot !== undefined ? { slot: body.slot || null } : {}),
          ...(body.title !== undefined ? { title: body.title.trim() } : {}),
          ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        },
      });
    });

    return NextResponse.json({ asset });
  } catch (err) {
    console.error("PATCH /api/admin/media/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update media asset." },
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
    const existing = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    await prisma.mediaAsset.delete({ where: { id } });

    try {
      await deleteStorageObject(existing.storageKey);
    } catch (storageErr) {
      console.warn("Storage cleanup warning:", storageErr);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/media/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete media asset." },
      { status: 500 },
    );
  }
}
