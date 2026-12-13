import { db } from "@/db";
import { auditCertificates, contracts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ShieldCheck } from "lucide-react";

export default async function VerifyPage(context: { params: Promise<{ code: string }> }) {
  const params = await context.params;
  const [cert] = await db.select().from(auditCertificates).where(eq(auditCertificates.verificationCode, params.code));
  
  if (!cert) return <div className="p-20 text-center">Kode Verifikasi Tidak Valid.</div>;

  const [contract] = await db.select().from(contracts).where(eq(contracts.id, cert.contractId));

  return (
    <div className="min-h-screen bg-[#F6FAF8] flex items-center justify-center p-4">
      <div className="bg-white p-12 rounded-3xl border border-[#3E8E7E]/20 shadow-xl max-w-lg w-full text-center space-y-6">
        <ShieldCheck className="w-20 h-20 text-[#3E8E7E] mx-auto" />
        <h1 className="text-2xl font-black">Audit Certificate Valid</h1>
        <p className="text-slate-600">Dokumen <span className="font-bold text-slate-900">{contract.title}</span> telah di-audit dan disetujui secara resmi oleh DocuGuard AI.</p>
        <div className="bg-[#B7DABB]/20 p-4 rounded-xl text-sm font-bold text-[#1F4E45]">
            Kode: {params.code}
        </div>
      </div>
    </div>
  );
}
