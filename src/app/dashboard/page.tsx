import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { contracts, contractClauses } from "@/db/schema";
import { eq } from "drizzle-orm";
import Navbar from "@/components/Navbar";
import { ShieldCheck, AlertTriangle, FileText, TrendingDown, ArrowUpRight, Plus, BookOpen, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const userContracts = await db.select().from(contracts).where(
    user.isDemoAccount ? eq(contracts.isDemo, true) : eq(contracts.ownerUserId, user.id)
  );

  const totalContracts = userContracts.length;
  const avgRisk = totalContracts > 0 ? Math.round(userContracts.reduce((acc, c) => acc + c.overallRiskScore, 0) / totalContracts) : 0;
  const totalValue = userContracts.reduce((acc, c) => acc + Number(c.contractValueIdr), 0);

  return (
    <div className="min-h-screen bg-[#F6FAF8] text-slate-900">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#3E8E7E]/15 shadow-sm">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Pusat Risiko Kontrak</h1>
            <p className="text-sm text-slate-600 mt-1">Selamat datang kembali, <strong className="text-[#3E8E7E]">{user.fullName}</strong> ({user.companyName})</p>
          </div>
          <div className="flex gap-3">
            <Link href="/contracts/new" className="px-4 py-2.5 rounded-xl bg-[#3E8E7E] hover:bg-[#2F7265] text-white font-bold text-sm shadow-md shadow-[#3E8E7E]/20 flex items-center gap-2">
              <Plus className="w-4 h-4" /> Audit Kontrak Baru
            </Link>
          </div>
        </div>

        {/* Strict Empty State for New Accounts */}
        {totalContracts === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#3E8E7E]/20 shadow-sm space-y-6 max-w-2xl mx-auto my-12">
            <div className="w-16 h-16 rounded-2xl bg-[#B7DABB]/30 text-[#3E8E7E] flex items-center justify-center mx-auto">
              <FileText className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900">Belum Ada Kontrak yang Diaudit</h3>
              <p className="text-sm text-slate-600">Akun baru dimulai bersih dengan 0 kontrak. Unggah dokumen kontrak pertama Anda atau impor template playbook standar untuk mulai mendeteksi risiko.</p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-2">
              <Link href="/contracts/new" className="px-6 py-3 rounded-xl bg-[#3E8E7E] text-white font-bold text-sm shadow-md shadow-[#3E8E7E]/20 flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" /> Audit Kontrak Pertama
              </Link>
              <Link href="/playbook" className="px-6 py-3 rounded-xl bg-[#B7DABB]/30 hover:bg-[#B7DABB]/50 text-[#1F4E45] font-semibold text-sm border border-[#3E8E7E]/30 flex items-center justify-center gap-2">
                <BookOpen className="w-4 h-4" /> Impor Aturan Playbook
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-2xl border border-[#3E8E7E]/15 shadow-sm space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Kontrak</p>
                <div className="flex justify-between items-baseline">
                  <h3 className="text-3xl font-black text-slate-900">{totalContracts}</h3>
                  <span className="text-xs font-bold text-[#3E8E7E] bg-[#3E8E7E]/10 px-2.5 py-1 rounded-full">Aktif</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-[#3E8E7E]/15 shadow-sm space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rata-Rata Risiko Awal</p>
                <div className="flex justify-between items-baseline">
                  <h3 className={`text-3xl font-black ${avgRisk > 60 ? "text-rose-600" : "text-amber-600"}`}>{avgRisk}/100</h3>
                  <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">Perlu Perhatian</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-[#3E8E7E]/15 shadow-sm space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Nilai Terlindungi</p>
                <div className="flex justify-between items-baseline">
                  <h3 className="text-2xl font-black text-[#1F4E45]">Rp {(totalValue / 1000000).toLocaleString("id-ID")} Jt</h3>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">Aman</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-[#3E8E7E]/15 shadow-sm space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status Kepatuhan</p>
                <div className="flex justify-between items-baseline">
                  <h3 className="text-2xl font-black text-[#3E8E7E]">Optimal</h3>
                  <span className="text-xs font-bold text-[#1F4E45] bg-[#B7DABB]/30 px-2.5 py-1 rounded-full">Playbook OK</span>
                </div>
              </div>
            </div>

            {/* Contracts Queue Table */}
            <div className="bg-white rounded-3xl border border-[#3E8E7E]/15 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-extrabold text-lg text-slate-900">Daftar Kontrak & Status Risiko</h3>
                <Link href="/contracts" className="text-xs font-bold text-[#3E8E7E] hover:underline">Lihat Semua →</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F6FAF8] text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-100">
                      <th className="p-4">Kode & Judul Kontrak</th>
                      <th className="p-4">Mitra (Counterparty)</th>
                      <th className="p-4">Jenis</th>
                      <th className="p-4">Nilai (Rp)</th>
                      <th className="p-4">Skor Risiko</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {userContracts.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F6FAF8]/60 transition-colors">
                        <td className="p-4">
                          <p className="font-bold text-slate-900">{c.title}</p>
                          <p className="text-xs text-slate-500 font-mono">{c.contractCode}</p>
                        </td>
                        <td className="p-4 font-medium text-slate-700">{c.counterpartyName}</td>
                        <td className="p-4 text-slate-600 text-xs">{c.contractType}</td>
                        <td className="p-4 font-semibold text-slate-900">Rp {Number(c.contractValueIdr).toLocaleString("id-ID")}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                            c.overallRiskScore > 70 ? "bg-rose-100 text-rose-700" : c.overallRiskScore > 40 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                          }`}>
                            {c.overallRiskScore}/100
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="capitalize text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                            {c.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <Link href={`/contracts/${c.id}`} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#3E8E7E]/10 hover:bg-[#3E8E7E] text-[#3E8E7E] hover:text-white text-xs font-bold transition-all">
                            Audit Workspace <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
