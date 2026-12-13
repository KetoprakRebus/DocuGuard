import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { contracts, auditCertificates } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";

export default async function DossierPage(context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const user = await getSessionUser();
  if (!user) redirect("/login");

  let contract;
  if (params.id === "latest") {
    const latest = await db.select().from(contracts)
      .where(and(eq(contracts.ownerUserId, user.id), eq(contracts.isDemo, user.isDemoAccount)))
      .orderBy(desc(contracts.createdAt)).limit(1);
    contract = latest[0];
  } else {
    [contract] = await db.select().from(contracts).where(eq(contracts.id, params.id));
  }

  if (!contract) {
      return (
          <div className="min-h-screen bg-[#F6FAF8] flex items-center justify-center p-4">
            <div className="bg-white border border-[#3E8E7E]/20 rounded-2xl p-8 text-center max-w-sm">
                <h2 className="text-lg font-bold mb-2">Belum Ada Dokumen Clearance PDF</h2>
                <p className="text-sm text-slate-600 mb-6">Audit kontrak terlebih dahulu untuk menghasilkan dokumen clearance.</p>
                <Link href="/contracts/new" className="bg-[#3E8E7E] text-white px-6 py-3 rounded-xl font-bold text-sm">+ Audit Kontrak Pertama →</Link>
            </div>
          </div>
      )
  }

  const [cert] = await db.select().from(auditCertificates).where(eq(auditCertificates.contractId, contract.id));

  return (
    <div className="min-h-screen bg-white p-12 text-slate-900 print:p-0">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex justify-between items-center pb-8 border-b-4 border-[#3E8E7E]">
            <h1 className="text-3xl font-black text-[#3E8E7E]">Executive Legal Audit Report</h1>
            <ShieldCheck className="w-12 h-12 text-[#B7DABB]" />
        </div>
        <div className="space-y-4">
            <h2 className="text-xl font-bold">Ringkasan Eksekutif: {contract?.title}</h2>
            <p className="text-sm">{contract?.executiveSummary}</p>
        </div>
        <div className="grid grid-cols-2 gap-4 bg-[#F6FAF8] p-6 rounded-2xl border border-[#3E8E7E]/20">
            <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Verification Code</p>
                <p className="text-lg font-bold text-[#3E8E7E]">{cert?.verificationCode}</p>
            </div>
            <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Issued Date</p>
                <p className="text-lg font-bold">{new Date(cert?.issuedAt || Date.now()).toLocaleDateString("id-ID")}</p>
            </div>
        </div>
      </div>
    </div>
  );
}
