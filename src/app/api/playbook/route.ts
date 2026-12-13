import { NextResponse } from "next/server";
import { db } from "@/db";
import { companyPlaybooks } from "@/db/schema";
import { eq, or, and } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rules = await db.select().from(companyPlaybooks).where(
      user.isDemoAccount 
        ? eq(companyPlaybooks.isDemo, true)
        : eq(companyPlaybooks.ownerUserId, user.id)
    );

    return NextResponse.json({ rules });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { ruleTitle, category, requirementText, severityIfViolated } = await req.json();
    if (!ruleTitle || !category || !requirementText) {
      return NextResponse.json({ error: "Field wajib diisi" }, { status: 400 });
    }

    const [newRule] = await db.insert(companyPlaybooks).values({
      ownerUserId: user.id,
      ruleTitle,
      category,
      requirementText,
      severityIfViolated: severityIfViolated || "high",
      isActive: true,
      isDemo: user.isDemoAccount,
    }).returning();

    return NextResponse.json({ success: true, rule: newRule });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
