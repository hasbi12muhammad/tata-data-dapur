"use client";

export const dynamic = "force-dynamic";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Password minimal 8 karakter");
      return;
    }
    if (password !== confirm) {
      toast.error("Password dan konfirmasi tidak sama");
      return;
    }
    setLoading(true);
    // Link recovery dari email memuat session satu kali; update password di bawahnya.
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error("Link tidak valid atau kedaluwarsa. Minta link baru di halaman login.");
      router.replace("/login");
      return;
    }
    toast.success("Password berhasil diganti. Silakan login.");
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[#F2EBD9] p-4">
      <div className="w-full max-w-sm">
        <div className="bg-[#FBF8F2] rounded-2xl border border-[#D9CCAF] shadow-sm p-6">
          <h2 className="text-base font-semibold text-[#2C1810] mb-5">
            Password baru
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Password baru"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="minimal 8 karakter"
            />
            <Input
              label="Ulangi password"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="••••••••"
            />
            <Button type="submit" loading={loading} size="lg" className="mt-1 w-full">
              Simpan Password
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-[#B88D6A] mt-6">
          Tata Data Dapur &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
