import { NextResponse } from "next/server";
import { db } from "@/db";
import { companyPlaybooks } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { isActive } = await req.json();
    await db.update(companyPlaybooks)
      .set({ isActive })
      .where(and(eq(companyPlaybooks.id, id), eq(companyPlaybooks.ownerUserId, user.id)));

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await db.delete(companyPlaybooks)
      .where(and(eq(companyPlaybooks.id, id), eq(companyPlaybooks.ownerUserId, user.id)));

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
