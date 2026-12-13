import { NextResponse } from "next/server";
import { db } from "@/db";
import { companyPlaybooks } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const perspective = body.perspective || user.defaultPerspective || "client";

    const clientRules = [
      { ruleTitle: "Termin Pembayaran Maksimal Net-30", category: "Payment Terms", requirementText: "Pembayaran harus dilakukan maksimal 30 hari setelah invoice diterima.", severityIfViolated: "high" },
      { ruleTitle: "Kepemilikan Penuh HAKI & Source Code", category: "IP Ownership", requirementText: "Seluruh hasil kustomisasi dan kode sumber wajib menjadi milik penuh Klien.", severityIfViolated: "high" },
      { ruleTitle: "Larangan Perpanjangan Otomatis Sepihak", category: "Termination & Auto-Renewal", requirementText: "Perpanjangan otomatis harus dengan pemberitahuan tertulis dan tanpa penalti.", severityIfViolated: "medium" },
      { ruleTitle: "Garansi SLA Uptime Minimal 99.5%", category: "Liability & Penalty", requirementText: "Vendor harus menjamin uptime sistem minimal 99.5% dengan penalti service credit jika gagal.", severityIfViolated: "medium" },
    ];

    const vendorRules = [
      { ruleTitle: "Pembayaran Uang Muka (DP) Minimal 40%", category: "Payment Terms", requirementText: "Kontrak wajib mencantumkan uang muka minimal 40% sebelum pekerjaan dimulai.", severityIfViolated: "high" },
      { ruleTitle: "Batasan Ganti Rugi Maksimal 100% Nilai Kontrak", category: "Liability & Penalty", requirementText: "Total liability cap tidak boleh melebihi nilai kontrak dan mengecualikan lost profits.", severityIfViolated: "high" },
      { ruleTitle: "Batas Revisi Maksimal 2 Putaran (Anti Scope-Creep)", category: "Termination & Auto-Renewal", requirementText: "Permintaan revisi klien dibatasi maksimal 2 kali; selebihnya dikenakan biaya tambahan.", severityIfViolated: "medium" },
      { ruleTitle: "Retensi HAKI Hingga Pelunasan 100%", category: "IP Ownership", requirementText: "Hak kekayaan intelektual beralih ke klien hanya setelah pelunasan pembayaran 100%.", severityIfViolated: "medium" },
    ];

    const rulesToInsert = perspective === "vendor" ? vendorRules : clientRules;

    const existingRules = await db.select().from(companyPlaybooks).where(
      and(
        user.isDemoAccount ? eq(companyPlaybooks.isDemo, true) : eq(companyPlaybooks.ownerUserId, user.id)
      )
    );

    const existingTitles = new Set(existingRules.map(r => r.ruleTitle));
    let insertedCount = 0;

    for (const rule of rulesToInsert) {
      if (!existingTitles.has(rule.ruleTitle)) {
        await db.insert(companyPlaybooks).values({
          ownerUserId: user.id,
          ruleTitle: rule.ruleTitle,
          category: rule.category,
          requirementText: rule.requirementText,
          severityIfViolated: rule.severityIfViolated,
          isActive: true,
          isDemo: user.isDemoAccount,
        });
        insertedCount++;
      }
    }

    const updatedRules = await db.select().from(companyPlaybooks).where(
      user.isDemoAccount ? eq(companyPlaybooks.isDemo, true) : eq(companyPlaybooks.ownerUserId, user.id)
    );

    return NextResponse.json({ success: true, insertedCount, rules: updatedRules }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
