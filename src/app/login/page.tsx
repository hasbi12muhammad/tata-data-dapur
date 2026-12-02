"use client";

export const dynamic = "force-dynamic";

import Image from "next/image";
import TdLogo from "../../../public/td-logo.png";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/hooks/useAuth";
import { createClient } from "@/lib/supabase/client";
import { getTenantConfig } from "@/lib/tenant/config";
import { useState } from "react";
import toast from "react-hot-toast";

export default function LoginPage() {
  const { signIn } = useAuth();
  const appName = getTenantConfig().name;
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // Karyawan login pakai username; email sintetisnya deterministik (tanpa query lookup).
    const id = email.trim().toLowerCase();
    const ok = await signIn(id.includes("@") ? id : `${id}@staff.tatadatadapur.my.id`, password);
    if (!ok) setLoading(false);
    // On success keep loading=true so button stays disabled while navigating
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    // Akun karyawan = username, email sintetisnya tak punya inbox. Resetnya lewat owner
    // (Pengaturan → Karyawan → Ganti password). Hanya email sungguhan yang dikirimi link.
    if (!v.includes("@")) {
      toast("Akun karyawan direset oleh pemilik toko lewat menu Pengaturan → Karyawan.", {
        icon: "ℹ️",
        duration: 6000,
      });
      return;
    }
    setLoading(true);
    const { error } = await createClient().auth.resetPasswordForEmail(v, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error("Gagal mengirim email reset. Coba lagi.");
      return;
    }
    setSent(true);
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[#F2EBD9] p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#7C563D] flex items-center justify-center mb-3">
            <Image src={TdLogo} alt="TD" width={36} height={36} className="object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-[#2C1810]">{appName}</h1>
          <p className="text-sm text-[#7C6352] mt-1">
            Kelola HPP & laporan bisnis dapur kamu
          </p>
        </div>

        {/* Form */}
        <div className="bg-[#FBF8F2] rounded-2xl border border-[#D9CCAF] shadow-sm p-6">
          {mode === "login" ? (
            <>
              <h2 className="text-base font-semibold text-[#2C1810] mb-5">
                Sign in to your account
              </h2>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input
                  label="Email / Username"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                  placeholder="email atau username karyawan"
                />
                <div>
                  <Input
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setSent(false);
                    }}
                    className="text-xs text-[#A05035] hover:underline mt-1.5"
                  >
                    Lupa password?
                  </button>
                </div>
                <Button
                  type="submit"
                  loading={loading}
                  size="lg"
                  className="mt-1 w-full"
                >
                  Sign In
                </Button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-base font-semibold text-[#2C1810] mb-5">
                Reset password
              </h2>
              {sent ? (
                <p className="text-sm text-[#4A3728] leading-relaxed">
                  Kalau email kamu terdaftar, link reset sudah dikirim. Cek inbox
                  atau folder spam — link berlaku 1 jam.
                </p>
              ) : (
                <form onSubmit={handleForgot} className="flex flex-col gap-4">
                  <Input
                    label="Email"
                    type="text"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="username"
                    placeholder="email pemilik akun"
                  />
                  <Button type="submit" loading={loading} size="lg" className="w-full">
                    Kirim Link Reset
                  </Button>
                </form>
              )}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setSent(false);
                }}
                className="text-xs text-[#7C6352] hover:underline mt-4"
              >
                ← Kembali ke login
              </button>
            </>
          )}
        </div>

        <p className="text-center text-xs text-[#B88D6A] mt-6">
          Tata Data Dapur &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
