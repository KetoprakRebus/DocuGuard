import { NextResponse } from "next/server";
import { db } from "@/db";
import { contractClauses } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { redlineStatus, suggestedRedlineText } = await req.json();
    
    await db.update(contractClauses)
      .set({ redlineStatus, suggestedRedlineText })
      .where(eq(contractClauses.id, id));

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
