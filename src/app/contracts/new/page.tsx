"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { ShieldCheck, Upload, ArrowRight, Sparkles } from "lucide-react";

export default function NewContractPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [counterpartyName, setCounterpartyName] = useState("");
  const [contractType, setContractType] = useState("SaaS / IT Vendor");
  const [perspective, setPerspective] = useState<"client" | "vendor">("client");
  const [contractValueIdr, setContractValueIdr] = useState(250000000);
  const [rawText, setRawText] = useState(`PERJANJIAN KERJASAMA PENGEMBANGAN SISTEM...\nPasal 4.1 Pembayaran wajib dilunasi dalam 90 hari.\nPasal 8.3 Tanggung jawab ganti rugi tanpa batasan maksimum (unlimited liability).\nPasal 12.1 Perpanjangan otomatis 1 tahun dengan penalti 100%.`);
  const [loading, setLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setUploadedFile(file);
    if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ""));
  };

  const sampleTemplates = [
    {
      title: "Perjanjian Lisensi & Pengembangan Sistem ERP Retail",
      counterparty: "PT Solusi Teknologi Nusantara",
      type: "SaaS / IT Vendor",
      value: 480000000,
      text: "PERJANJIAN LISENSI DAN PENGEMBANGAN SISTEM ERP RETAIL...\nPasal 4.1 Pembayaran wajib dilunasi dalam 90 hari kalender.\nPasal 8.3 Tanggung jawab ganti rugi tanpa batasan maksimum (unlimited liability).\nPasal 12.1 Perpanjangan otomatis 1 tahun dengan penalti 100%."
    },
    {
      title: "Kontrak Jasa Logistik & Cold-Chain Distribution",
      counterparty: "PT Logistik Dingin Sejahtera",
      type: "Procurement / Supply",
      value: 240000000,
      text: "PERJANJIAN LOGISTIK COLD-CHAIN...\nPasal 6.2 Kenaikan tarif sepihak 25% per tahun.\nPasal 9.1 Force majeure tidak mencakup pemadaman listrik PLN."
    }
  ];

  const handleTemplateLoad = (tpl: typeof sampleTemplates[0]) => {
    setTitle(tpl.title);
    setCounterpartyName(tpl.counterparty);
    setContractType(tpl.type);
    setContractValueIdr(tpl.value);
    setRawText(tpl.text);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let res;
    if (uploadedFile) {
      const formData = new FormData();
      formData.append("file", uploadedFile);
      formData.append("title", title);
      formData.append("counterpartyName", counterpartyName);
      formData.append("contractType", contractType);
      formData.append("perspective", perspective);
      formData.append("contractValueIdr", contractValueIdr.toString());
      res = await fetch("/api/contracts", { method: "POST", body: formData });
    } else {
      res = await fetch("/api/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, counterpartyName, contractType, perspective, contractValueIdr, rawText })
      });
    }

    const data = await res.json();
    setLoading(false);

    if (res.ok && data.contractId) {
      router.push(`/contracts/${data.contractId}`);
    } else {
      alert(data.error || "Gagal mengaudit kontrak");
    }
  };

  return (
    <div className="min-h-screen bg-[#F6FAF8] text-slate-900">
      <Navbar user={{ fullName: "User", companyName: "Workspace", defaultPerspective: perspective }} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="bg-white p-6 rounded-3xl border border-[#3E8E7E]/15 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Studio Audit AI Kontrak</h1>
              <p className="text-sm text-slate-600">Unggah dokumen atau gunakan template instan untuk memulai analisis risiko.</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#B7DABB]/30 text-[#1F4E45] text-xs font-bold border border-[#3E8E7E]/20">Gemini 2.5 Flash</span>
          </div>

          <div className="flex gap-2 pt-2">
            {sampleTemplates.map((tpl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleTemplateLoad(tpl)}
                className="px-3.5 py-2 rounded-xl bg-[#F6FAF8] hover:bg-[#3E8E7E]/10 border border-[#3E8E7E]/30 text-xs font-semibold text-[#3E8E7E] transition-all"
              >
                📋 Muat Contoh #{i + 1}
              </button>
            ))}
          </div>

          {/* File Upload Box */}
          <div className="pt-4">
            <label className="block text-xs font-semibold text-slate-700 mb-2">Unggah File Dokumen Kontrak (.PDF, .DOCX, .TXT)</label>
            <div className="border-2 border-dashed border-[#3E8E7E] bg-[#B7DABB]/20 hover:bg-[#B7DABB]/30 rounded-2xl p-6 text-center cursor-pointer relative">
              <input
                type="file"
                accept=".pdf,.docx,.txt,application/pdf"
                onChange={(e) => handleFile(e.target.files?.[0])}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="space-y-2">
                <Upload className="w-8 h-8 text-[#3E8E7E] mx-auto" />
                <p className="text-sm font-bold text-slate-800">Klik atau Tarik File Kontrak ke Sini</p>
                <p className="text-xs text-slate-500">Mendukung format PDF, DOCX, dan TXT</p>
                {uploadedFile && (
                  <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-white rounded-xl border border-[#3E8E7E]/30 text-xs font-semibold text-[#3E8E7E]">
                    <span>{uploadedFile.name} ({(uploadedFile.size / 1024).toFixed(1)} KB)</span>
                    <button type="button" onClick={() => setUploadedFile(null)} className="text-rose-500 hover:font-bold">×</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-[#3E8E7E]/15 shadow-sm space-y-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Kontrak / Perjanjian</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="cth: Perjanjian Kerjasama Teknologi"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3E8E7E] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Mitra (Counterparty)</label>
              <input
                type="text"
                required
                value={counterpartyName}
                onChange={(e) => setCounterpartyName(e.target.value)}
                placeholder="cth: PT Mitra Solusi Utama"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3E8E7E] text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Kontrak</label>
              <select
                value={contractType}
                onChange={(e) => setContractType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3E8E7E] text-sm bg-white"
              >
                <option value="SaaS / IT Vendor">SaaS / IT Vendor</option>
                <option value="Procurement / Supply">Procurement / Supply</option>
                <option value="NDA / Kemitraan">NDA / Kemitraan</option>
                <option value="Kontrak Kerja / Konsultan">Kontrak Kerja / Konsultan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Posisi Anda (Perspektif)</label>
              <select
                value={perspective}
                onChange={(e: any) => setPerspective(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3E8E7E] text-sm bg-white"
              >
                <option value="client">Pihak Klien / Pembeli</option>
                <option value="vendor">Pihak Vendor / Mitra</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nilai Kontrak (Rp)</label>
              <input
                type="number"
                value={contractValueIdr}
                onChange={(e) => setContractValueIdr(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3E8E7E] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Teks Mentah Kontrak (Raw Text)</label>
            <textarea
              rows={8}
              required={!uploadedFile}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3E8E7E] text-xs font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-[#3E8E7E] hover:bg-[#2F7265] text-white font-bold text-sm shadow-xl shadow-[#3E8E7E]/25 transition-all flex items-center justify-center gap-2"
          >
            {loading ? "AI Sedang Menganalisis Pasal & Risiko..." : "Jalankan Audit & Redline Studio AI"}
            <Sparkles className="w-4 h-4" />
          </button>
        </form>
      </main>
    </div>
  );
}
