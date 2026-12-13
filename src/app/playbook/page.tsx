"use client";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { BookOpen, Plus, Trash2, CheckCircle2, Sparkles, ShieldCheck } from "lucide-react";

export default function PlaybookPage() {
  const [rules, setRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [message, setMessage] = useState<string | null>(null);

  const fetchPlaybook = async () => {
    const res = await fetch("/api/playbook");
    const data = await res.json();
    setRules(data.rules || []);
  };

  useEffect(() => {
    fetch("/api/auth/me").then(res => res.json()).then(data => setUser(data.user));
    fetchPlaybook();
  }, []);

  const handleSeed = async (perspective: "client" | "vendor") => {
    setLoading(true);
    setMessage(null);
    const res = await fetch("/api/playbook/seed-defaults", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ perspective })
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setMessage(`Berhasil memasukkan ${data.insertedCount} aturan standar (${perspective.toUpperCase()}).`);
      fetchPlaybook();
    } else {
      setMessage(data.error || "Gagal mengimpor playbook");
    }
  };

  const handleToggle = async (id: string, currentActive: boolean) => {
    await fetch(`/api/playbook/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !currentActive })
    });
    fetchPlaybook();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/playbook/${id}`, { method: "DELETE" });
    fetchPlaybook();
  };

  return (
    <div className="min-h-screen bg-[#F6FAF8] text-slate-900">
      <Navbar user={user} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#3E8E7E]/15 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-[#3E8E7E]" /> Company Playbook Manager
              </h1>
              <p className="text-sm text-slate-600 mt-1">Aturan standar internal perusahaan yang digunakan AI untuk memeriksa pelanggaran klausul kontrak secara otomatis.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleSeed("client")}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl bg-[#3E8E7E] hover:bg-[#2F7265] text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Impor Standar Klien
              </button>
              <button
                onClick={() => handleSeed("vendor")}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Impor Standar Vendor
              </button>
            </div>
          </div>

          {message && (
            <div className="p-3 rounded-xl bg-[#B7DABB]/30 border border-[#3E8E7E]/30 text-[#1F4E45] text-xs font-semibold">
              {message}
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-[#3E8E7E]/15 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-base text-slate-900">Daftar Aturan Aktif ({rules.length})</h3>
          {rules.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">Belum ada aturan playbook. Klik tombol impor di atas untuk memasang aturan standar.</p>
          ) : (
            <div className="space-y-3">
              {rules.map((rule) => (
                <div key={rule.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-2xl border border-slate-200 bg-[#F6FAF8]/50 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#3E8E7E]/10 text-[#3E8E7E]">{rule.category}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${rule.severityIfViolated === 'high' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                        Severity: {rule.severityIfViolated.toUpperCase()}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900">{rule.ruleTitle}</h4>
                    <p className="text-xs text-slate-600">{rule.requirementText}</p>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <button
                      onClick={() => handleToggle(rule.id, rule.isActive)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                        rule.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {rule.isActive ? "Aktif" : "Nonaktif"}
                    </button>
                    <button
                      onClick={() => handleDelete(rule.id)}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition-colors"
                      title="Hapus Aturan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
