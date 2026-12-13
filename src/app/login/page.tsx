"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowRight, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      router.push("/dashboard");
    } else {
      setError(data.error || "Gagal masuk");
    }
  };

  const handleDemoLogin = async (perspective: "client" | "vendor") => {
    await fetch("/api/auth/demo-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ perspective }),
    });
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#F6FAF8] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex w-12 h-12 rounded-2xl bg-[#3E8E7E] items-center justify-center text-white shadow-lg shadow-[#3E8E7E]/25 mb-4">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Masuk ke DocuGuard AI</h2>
        <p className="mt-2 text-sm text-slate-600">Atau gunakan akun demo instan di bawah ini</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-[0_10px_30px_rgb(62,142,126,0.08)] rounded-3xl border border-[#3E8E7E]/15 space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleDemoLogin("client")}
              className="px-4 py-3 rounded-xl bg-[#B7DABB]/30 hover:bg-[#B7DABB]/50 text-[#1F4E45] text-xs font-bold border border-[#3E8E7E]/30 transition-all text-center"
            >
              🛡️ Demo Klien (Buyer)
            </button>
            <button
              onClick={() => handleDemoLogin("vendor")}
              className="px-4 py-3 rounded-xl bg-white hover:bg-[#3E8E7E]/10 text-[#3E8E7E] text-xs font-bold border border-[#3E8E7E]/30 transition-all text-center"
            >
              ⚖️ Demo Vendor (Supplier)
            </button>
          </div>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-xs text-slate-400 uppercase font-semibold">Atau email terdaftar</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">{error}</div>}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Perusahaan</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@perusahaan.co.id"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3E8E7E] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3E8E7E] text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Tampilkan atau sembunyikan password"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#3E8E7E]"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#3E8E7E] hover:bg-[#2F7265] text-white font-bold text-sm shadow-lg shadow-[#3E8E7E]/25 transition-all flex items-center justify-center gap-2"
            >
              {loading ? "Memproses..." : "Masuk ke Workspace"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-slate-600">
            Belum punya akun? <a href="/register" className="text-[#3E8E7E] font-bold hover:underline">Daftar Gratis</a>
          </p>
        </div>
      </div>
    </div>
  );
}
