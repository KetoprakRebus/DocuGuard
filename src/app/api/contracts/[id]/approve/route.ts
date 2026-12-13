import { NextResponse } from "next/server";
import { db } from "@/db";
import { contracts, contractClauses, auditCertificates } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const contract = await db.query.contracts.findFirst({ where: (contracts, { eq }) => eq(contracts.id, id) });
    if (!contract) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const clauses = await db.select().from(contractClauses).where(eq(contractClauses.contractId, id));
    
    // Simple calculation of final risk score based on accepted redlines
    let finalScore = contract.overallRiskScore;
    clauses.forEach(c => {
        if (c.redlineStatus === "accepted_redline") finalScore -= Math.floor(c.riskScore * 0.5);
    });
    finalScore = Math.max(0, Math.min(100, finalScore));

    await db.update(contracts).set({ status: "approved", postRedlineRiskScore: finalScore }).where(eq(contracts.id, id));

    await db.insert(auditCertificates).values({
      contractId: id,
      verificationCode: `DG-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      approvedBy: user.fullName,
      initialRiskScore: contract.overallRiskScore,
      finalRiskScore: finalScore,
    });

    return NextResponse.json({ success: true, finalScore });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
