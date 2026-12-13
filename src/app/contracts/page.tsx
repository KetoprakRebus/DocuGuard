import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { contracts } from "@/db/schema";
import { eq } from "drizzle-orm";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, Plus, ArrowUpRight } from "lucide-react";

export default async function ContractsListPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const userContracts = await db.select().from(contracts).where(
    user.isDemoAccount ? eq(contracts.isDemo, true) : eq(contracts.ownerUserId, user.id)
  );

  return (
    <div className="min-h-screen bg-[#F6FAF8] text-slate-900">
      <Navbar user={user} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-[#3E8E7E]/15 shadow-sm">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Semua Kontrak</h1>
            <p className="text-sm text-slate-600">Kelola dan tinjau seluruh dokumen kontrak yang telah di-audit.</p>
          </div>
          <Link href="/contracts/new" className="px-4 py-2.5 rounded-xl bg-[#3E8E7E] text-white font-bold text-sm shadow-md flex items-center gap-2">
            <Plus className="w-4 h-4" /> Audit Kontrak Baru
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userContracts.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl p-6 border border-[#3E8E7E]/15 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-bold text-[#3E8E7E] bg-[#3E8E7E]/10 px-2.5 py-1 rounded-md">{c.contractCode}</span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${c.overallRiskScore > 70 ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                    Risiko: {c.overallRiskScore}/100
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-lg leading-snug">{c.title}</h3>
                <p className="text-xs text-slate-600 font-medium">Mitra: {c.counterpartyName}</p>
                <p className="text-xs text-slate-500">Nilai: Rp {Number(c.contractValueIdr).toLocaleString("id-ID")}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <span className="text-xs font-semibold capitalize text-slate-500">Status: {c.status}</span>
                <Link href={`/contracts/${c.id}`} className="px-3 py-1.5 rounded-xl bg-[#3E8E7E]/10 hover:bg-[#3E8E7E] text-[#3E8E7E] hover:text-white text-xs font-bold transition-all flex items-center gap-1">
                  Buka Workspace <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
