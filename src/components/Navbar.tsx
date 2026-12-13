"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShieldCheck, FileText, LayoutDashboard, BookOpen, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar({ user }: { user: any }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const navLinks = [
    { href: "/dashboard", label: "Pusat Risiko", icon: LayoutDashboard },
    { href: "/contracts", label: "Semua Kontrak", icon: FileText },
    { href: "/contracts/new", label: "+ Audit Baru", icon: ShieldCheck },
    { href: "/playbook", label: "Playbook", icon: BookOpen },
    { href: "/contracts/latest/dossier", label: "Clearance PDF", icon: FileText },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-[#3E8E7E]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#3E8E7E] flex items-center justify-center text-white shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl text-slate-900 tracking-tight">DocuGuard <span className="text-[#3E8E7E]">AI</span></span>
            </Link>
            <span className="hidden sm:inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-[#B7DABB]/30 text-[#1F4E45] border border-[#3E8E7E]/20">
              {user?.defaultPerspective === "client" ? "🛡️ Sudut Pandang Klien" : "⚖️ Sudut Pandang Vendor"}
            </span>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive 
                      ? "bg-[#3E8E7E] text-white shadow-sm" 
                      : "text-slate-600 hover:bg-[#3E8E7E]/10 hover:text-[#3E8E7E]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-800">{user?.fullName}</p>
              <p className="text-[10px] text-slate-500">{user?.companyName}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
              title="Keluar"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile hamburger */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:bg-[#3E8E7E]/10"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#3E8E7E]/15 px-4 pt-2 pb-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#3E8E7E]/10"
            >
              {link.label}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            Keluar ({user?.fullName})
          </button>
        </div>
      )}
    </nav>
  );
}
