import { NextResponse } from "next/server";
import { db } from "@/db";
import { contracts, contractClauses, companyPlaybooks } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { auditContractWithAI } from "@/lib/ai-auditor";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const contract = await db.query.contracts.findFirst({
      where: (contracts, { eq }) => eq(contracts.id, id),
    });

    if (!contract) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Flip perspective
    const newPerspective = contract.perspective === "client" ? "vendor" : "client";

    const activePlaybooks = await db.select().from(companyPlaybooks).where(
      and(
        user.isDemoAccount ? eq(companyPlaybooks.isDemo, true) : eq(companyPlaybooks.ownerUserId, user.id),
        eq(companyPlaybooks.isActive, true)
      )
    );

    const auditResult = await auditContractWithAI({
      rawText: contract.rawText,
      title: contract.title,
      counterpartyName: contract.counterpartyName,
      contractType: contract.contractType,
      perspective: newPerspective as "client" | "vendor",
      contractValueIdr: contract.contractValueIdr,
      activePlaybookRules: activePlaybooks.map(p => ({
        ruleTitle: p.ruleTitle, category: p.category, requirementText: p.requirementText, severityIfViolated: p.severityIfViolated
      }))
    });

    // Update contract and clauses
    await db.update(contracts)
      .set({ perspective: newPerspective, overallRiskScore: auditResult.overallRiskScore, postRedlineRiskScore: auditResult.postRedlineRiskScore })
      .where(eq(contracts.id, id));

    await db.delete(contractClauses).where(eq(contractClauses.contractId, id));
    await db.insert(contractClauses).values(auditResult.clauses.map(c => ({
      ...c,
      contractId: id
    })));

    return NextResponse.json({ success: true, newPerspective });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
