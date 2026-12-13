import { NextResponse } from "next/server";
import { db } from "@/db";
import { contracts, contractClauses, companyPlaybooks } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { auditContractWithAI } from "@/lib/ai-auditor";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const contentType = req.headers.get("content-type") || "";
    let rawText = "";
    let title = "";
    let counterpartyName = "";
    let contractType = "SaaS / IT Vendor";
    let perspective = "client";
    let contractValueIdr = 0;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File;
      if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

      const buffer = Buffer.from(await file.arrayBuffer());
      if (file.type === "application/pdf") {
        const data = await pdfParse(buffer);
        rawText = data.text;
      } else if (file.name.endsWith(".docx")) {
        const result = await mammoth.extractRawText({ buffer });
        rawText = result.value;
      } else {
        rawText = await file.text();
      }

      title = (formData.get("title") as string) || file.name;
      counterpartyName = (formData.get("counterpartyName") as string) || "Unknown";
      contractType = (formData.get("contractType") as string) || "SaaS / IT Vendor";
      perspective = (formData.get("perspective") as string) || "client";
      contractValueIdr = Number(formData.get("contractValueIdr")) || 0;
    } else {
      const body = await req.json();
      rawText = body.rawText;
      title = body.title;
      counterpartyName = body.counterpartyName;
      contractType = body.contractType;
      perspective = body.perspective;
      contractValueIdr = body.contractValueIdr;
    }

    if (!rawText.trim()) return NextResponse.json({ error: "Gagal mengekstrak teks kontrak. Pastikan dokumen mengandung teks yang terbaca." }, { status: 400 });

    const activePlaybooks = await db.select().from(companyPlaybooks).where(
      and(
        user.isDemoAccount ? eq(companyPlaybooks.isDemo, true) : eq(companyPlaybooks.ownerUserId, user.id),
        eq(companyPlaybooks.isActive, true)
      )
    );

    const auditResult = await auditContractWithAI({
      rawText, title, counterpartyName, contractType, perspective: perspective as "client" | "vendor", contractValueIdr,
      activePlaybookRules: activePlaybooks.map(p => ({
        ruleTitle: p.ruleTitle, category: p.category, requirementText: p.requirementText, severityIfViolated: p.severityIfViolated
      }))
    });

    const [newContract] = await db.insert(contracts).values({
      ownerUserId: user.id,
      contractCode: `CTR-${new Date().getFullYear()}-${Math.floor(Math.random() * 900) + 100}`,
      title, counterpartyName, contractType, perspective: perspective as "client" | "vendor", contractValueIdr,
      overallRiskScore: auditResult.overallRiskScore,
      postRedlineRiskScore: auditResult.postRedlineRiskScore,
      status: "audited",
      rawText,
      executiveSummary: auditResult.executiveSummary,
      negotiationEmailDraft: auditResult.negotiationEmailDraft,
      isDemo: user.isDemoAccount
    }).returning();

    await db.insert(contractClauses).values(auditResult.clauses.map(c => ({
      ...c,
      contractId: newContract.id
    })));

    return NextResponse.json({ success: true, contractId: newContract.id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
