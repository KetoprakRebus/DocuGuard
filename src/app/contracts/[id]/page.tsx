"use client";
import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { RefreshCw, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function ContractWorkspacePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Memuat Workspace...</div>}>
      <WorkspaceContent />
    </Suspense>
  );
}

function WorkspaceContent() {
  const { id } = useParams() as { id: string };
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/contracts/${id}`);
    const json = await res.json();
    if (!res.ok) setError(json.error);
    else setData(json);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [id]);

  if (loading) return <div className="p-8">Loading...</div>;
  if (error || !data) {
    if (error === "no_contracts") {
      return (
        <div className="min-h-screen bg-[#F6FAF8] flex items-center justify-center p-4">
          <div className="bg-white border border-[#3E8E7E]/20 rounded-2xl p-12 text-center shadow-sm max-w-lg">
            <h2 className="text-xl font-bold mb-4">Belum Ada Dokumen Executive Clearance</h2>
            <p className="text-slate-600 mb-6 text-sm">Anda harus mengaudit kontrak pertama Anda sebelum dapat melihat Executive Dossier.</p>
            <Link href="/contracts/new" className="bg-[#3E8E7E] text-white px-6 py-3 rounded-xl font-bold text-sm">
              + Audit Kontrak Pertama →
            </Link>
          </div>
        </div>
      );
    }
    return <div className="p-8 text-rose-600">Error: {error || "Kontrak tidak ditemukan"}</div>;
  }

  return (
    <div className="min-h-screen bg-[#F6FAF8]">
      <Navbar user={{ fullName: data.contract.ownerUserId, companyName: "Workspace" }} />
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="bg-white p-6 rounded-3xl border border-[#3E8E7E]/15 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold">{data.contract.title}</h1>
            <p className="text-xs text-slate-500">{data.contract.counterpartyName} • {data.contract.perspective.toUpperCase()}</p>
          </div>
        </div>
        
        {/* Workspace UI */}
        <div className="grid md:grid-cols-12 gap-8">
          <div className="md:col-span-8 space-y-6">
            {data.clauses.map((c: any) => (
              <div key={c.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-[#3E8E7E]">{c.clauseNumber} — {c.clauseTitle}</h3>
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg">{c.originalText}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
