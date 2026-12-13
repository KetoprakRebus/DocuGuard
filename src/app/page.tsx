"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowRight, CheckCircle2, AlertTriangle, FileText, Lock, Sparkles, Scale, Zap } from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const [sandboxPerspective, setSandboxPerspective] = useState<"client" | "vendor">("client");
  const [selectedTrap, setSelectedTrap] = useState<number>(0);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/me").then(res => res.json()).then(data => setUser(data.user));
  }, []);

  const trapClauses = [
    {
      title: "Auto-Renewal & Penalti 100%",
      text: "Perjanjian ini akan diperpanjang secara otomatis selama 1 tahun penuh kecuali pemberitahuan dikirimkan 180 hari sebelumnya, dengan penalti pembatalan sebesar 100% dari nilai sisa kontrak.",
      riskScore: 88,
      postScore: 15,
      explanation: "Risiko keterikatan jangka panjang dan denda finansial yang tidak proporsional.",
      redline: "Perjanjian berlaku sesuai jangka waktu dan dapat diperpanjang atas kesepakatan tertulis kedua belah pihak dengan pemberitahuan 30 hari sebelumnya tanpa penalti."
    },
    {
      title: "Pengalihan Hak Cipta Total (IP Loss)",
      text: "Seluruh hak kekayaan intelektual, kode sumber, dan hasil kustomisasi yang diciptakan Pihak Kedua menjadi milik mutlak Pihak Pertama tanpa hak royalti lanjutan.",
      riskScore: 74,
      postScore: 20,
      explanation: "Kehilangan aset intelektual strategis perusahaan tanpa kompensasi yang adil.",
      redline: "Hak kekayaan intelektual atas latar belakang (background IP) tetap pada masing-masing pihak, sementara hasil kustomisasi khusus diberikan lisensi eksklusif."
    },
    {
      title: "Termin Pembayaran Net-120 Hari",
      text: "Pembayaran atas setiap tagihan akan dilunasi oleh Pihak Pertama dalam jangka waktu 120 (seratus dua puluh) hari kerja setelah dokumen lengkap diverifikasi.",
      riskScore: 81,
      postScore: 12,
      explanation: "Termin pembayaran 4 bulan sangat merusak arus kas (cash flow) operasional vendor.",
      redline: "Pembayaran wajib dilunasi oleh Pihak Pertama dalam jangka waktu selambat-lambatnya 30 (tiga puluh) hari kalender setelah invoice dan BAST diterima."
    }
  ];

  const currentTrap = trapClauses[selectedTrap];

  const handleDemoLogin = async (persp: "client" | "vendor") => {
    await fetch("/api/auth/demo-login", {
      method: "POST",
      body: JSON.stringify({ perspective: persp }),
      headers: { "Content-Type": "application/json" }
    });
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#F6FAF8] text-slate-900 selection:bg-[#B7DABB] selection:text-[#1F4E45]">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-[#3E8E7E]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#3E8E7E] flex items-center justify-center text-white shadow-md shadow-[#3E8E7E]/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-xl text-slate-900 tracking-tight">DocuGuard <span className="text-[#3E8E7E]">AI</span></span>
              <span className="hidden sm:ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#B7DABB]/30 text-[#1F4E45] border border-[#3E8E7E]/20">
                Legal-Tech Engine
              </span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#fitur" className="hover:text-[#3E8E7E] transition-colors">Fitur Utama</a>
            <a href="#simulasi" className="hover:text-[#3E8E7E] transition-colors">Simulasi AI</a>
            <a href="#cara-kerja" className="hover:text-[#3E8E7E] transition-colors">Cara Kerja</a>
            <a href="#playbook" className="hover:text-[#3E8E7E] transition-colors">Standar Playbook</a>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Link href="/dashboard" className="px-5 py-2.5 rounded-xl bg-[#3E8E7E] text-white text-sm font-semibold shadow-lg shadow-[#3E8E7E]/25">
                Buka Pusat Risiko (Dashboard) →
              </Link>
            ) : (
              <>
                <button onClick={() => router.push("/login")} className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-[#3E8E7E]">Masuk</button>
                <button onClick={() => router.push("/register")} className="px-5 py-2.5 rounded-xl bg-[#3E8E7E] hover:bg-[#2F7265] text-white text-sm font-semibold shadow-lg shadow-[#3E8E7E]/25">
                  Daftar Gratis
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-[#B7DABB]/25 rounded-full blur-3xl pointer-events-none -z-10"></div>
        
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#B7DABB]/40 border border-[#3E8E7E]/30 text-[#1F4E45] text-xs font-semibold">
              <Sparkles className="w-4 h-4 text-[#3E8E7E]" />
              Pelindung Kontrak & Negosiator Redline Berbasis AI
            </div>
            
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 leading-[1.15]">
              Audit Risiko Kontrak Bisnis dalam Hitungan Detik, <span className="text-[#3E8E7E] underline decoration-[#B7DABB] decoration-4 underline-offset-8">Bukan Hari.</span>
            </h1>

            <p className="text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Deteksi klausul jebakan (*trap clauses*), validasi kepatuhan playbook internal perusahaan, dan hasilkan usulan redline tawar-menimbang secara instan untuk Pihak Klien maupun Vendor.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button onClick={() => router.push("/contracts/new")} className="w-full sm:w-auto px-6 py-4 rounded-xl bg-[#3E8E7E] hover:bg-[#2F7265] text-white font-bold shadow-xl shadow-[#3E8E7E]/25 transition-all flex items-center justify-center gap-2 group">
                Mulai Audit Kontrak Sekarang
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button onClick={() => handleDemoLogin("client")} className="w-full sm:w-auto px-5 py-4 rounded-xl bg-[#B7DABB]/45 hover:bg-[#B7DABB]/70 text-[#1F4E45] font-semibold transition-all border border-[#3E8E7E]/20">
                Coba Demo Klien
              </button>
              <button onClick={() => handleDemoLogin("vendor")} className="w-full sm:w-auto px-5 py-4 rounded-xl bg-white hover:bg-[#3E8E7E]/5 text-[#3E8E7E] font-semibold border border-[#3E8E7E]/30 transition-all">
                Coba Demo Vendor
              </button>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#3E8E7E]" /> Tanpa Kartu Kredit</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#3E8E7E]" /> Ekspor PDF Executive Dossier</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#3E8E7E]" /> Multi-Perspektif Klien & Vendor</span>
            </div>
          </div>

          {/* Right Column: Live Contract X-Ray Preview Card */}
          <div className="lg:col-span-5">
            <div className="relative bg-white rounded-3xl p-6 border border-[#3E8E7E]/20 shadow-[0_20px_50px_rgb(62,142,126,0.12)] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#3E8E7E] to-[#B7DABB]"></div>
              
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <span className="text-xs font-semibold text-slate-400 ml-2">X-Ray Scanner v2.5</span>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">Skor Risiko: 78/100</span>
              </div>

              <div className="space-y-4 mb-6 relative">
                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#3E8E7E]/10 to-transparent pointer-events-none animate-laser"></div>
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs space-y-1">
                  <p className="font-bold text-rose-800 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" /> Pasal 7.2 — Auto-Renewal & Penalti 100%
                  </p>
                  <p className="text-rose-600 line-through">"Perjanjian diperpanjang otomatis 1 tahun dengan penalti 100% jika dibatalkan..."</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                  <p className="font-bold text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Usulan Redline AI (Counter-Proposal)
                  </p>
                  <p className="text-emerald-700 font-medium">"Perjanjian dapat diperpanjang atas kesepakatan tertulis dengan pemberitahuan 30 hari."</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#B7DABB]/20 border border-[#3E8E7E]/30 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-600 font-medium">Hasil Post-Redline Risk</p>
                  <p className="text-xl font-black text-[#1F4E45]">Turun ke 21/100 (Aman)</p>
                </div>
                <span className="px-3 py-1 rounded-xl bg-[#3E8E7E] text-white text-xs font-bold shadow-sm">Hemat Rp 480 Juta</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Trap-Clause Sandbox Section */}
      <section id="simulasi" className="py-20 bg-white border-y border-[#3E8E7E]/15 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center space-y-3 mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900">Uji Coba Langsung Trap-Clause Detector</h2>
            <p className="text-slate-600 max-w-xl mx-auto">Pilih salah satu klausul jebakan di bawah ini dan saksikan bagaimana DocuGuard AI mendeteksi bahaya dan merumuskan redline secara instan.</p>
          </div>

          <div className="bg-[#F6FAF8] rounded-3xl p-6 sm:p-8 border border-[#3E8E7E]/20 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                {trapClauses.map((trap, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedTrap(idx)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                      selectedTrap === idx
                        ? "bg-[#3E8E7E] text-white shadow-sm"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-[#3E8E7E]/10"
                    }`}
                  >
                    Klausul {idx + 1}
                  </button>
                ))}
              </div>

              <div className="flex bg-white rounded-xl p-1 border border-[#3E8E7E]/20">
                <button
                  onClick={() => setSandboxPerspective("client")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${sandboxPerspective === "client" ? "bg-[#3E8E7E] text-white" : "text-slate-600"}`}
                >
                  Sudut Pandang Klien
                </button>
                <button
                  onClick={() => setSandboxPerspective("vendor")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${sandboxPerspective === "vendor" ? "bg-[#3E8E7E] text-white" : "text-slate-600"}`}
                >
                  Sudut Pandang Vendor
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-rose-200 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md">🚨 Bahaya: {currentTrap.title}</span>
                  <span className="text-sm font-black text-rose-600">Risk Score: {currentTrap.riskScore}/100</span>
                </div>
                <p className="text-sm text-slate-700 italic bg-rose-50/50 p-3 rounded-xl border border-rose-100">"{currentTrap.text}"</p>
                <p className="text-xs text-slate-600"><strong className="text-rose-800">Dampak Bisnis:</strong> {currentTrap.explanation}</p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-emerald-200 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">✅ Counter-Proposal Redline AI</span>
                  <span className="text-sm font-black text-emerald-600">Post-Risk: {currentTrap.postScore}/100</span>
                </div>
                <p className="text-sm text-emerald-900 font-medium bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">"{currentTrap.redline}"</p>
                <p className="text-xs text-slate-600"><strong className="text-emerald-800">Rekomendasi Negosiasi:</strong> Lindungi posisi tawar perusahaan tanpa menghambat deal komersial.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8 text-center text-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 DocuGuard AI. Seluruh Hak Cipta Dilindungi.</p>
          <div className="flex gap-6 text-slate-400">
            <a href="/login" className="hover:text-white">Masuk</a>
            <a href="/register" className="hover:text-white">Daftar</a>
            <a href="/dashboard" className="hover:text-white">Dashboard</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
