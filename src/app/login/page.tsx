"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const isDevBypassEmailVerification =
  process.env.NEXT_PUBLIC_DEV_BYPASS_EMAIL_VERIFICATION === "true";

export default function LoginPage() {
  const router = useRouter();
  const [nrp, setNrp] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Find email by NRP from public index
      const nrpValue = nrp.trim();
      const indexSnap = await getDoc(doc(db, "nrpIndex", nrpValue));
      if (!indexSnap.exists()) {
        setError("NRP tidak ditemukan.");
        setLoading(false);
        return;
      }

      const email = String(indexSnap.data().email || "");
      const credential = await signInWithEmailAndPassword(auth, email, password);

      if (!credential.user.emailVerified && !isDevBypassEmailVerification) {
        setError("Email belum diverifikasi. Cek inbox kamu.");
        await auth.signOut();
        setLoading(false);
        return;
      }

      router.push("/dashboard");
    } catch {
      setError("NRP atau password salah.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#08080f] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/">
            <Image src="/logo.png" alt="IEEE SB PENS" width={48} height={48} className="brightness-0 invert mb-3" />
          </Link>
          <h1 className="text-white font-black text-2xl" style={{ fontFamily: "var(--font-orbitron)" }}>
            IEEE SB PENS
          </h1>
          <p className="text-white/50 text-sm mt-1">Masuk ke akun kamu</p>
        </div>

        <form
          onSubmit={handleLogin}
          className="bg-[#0d0d1a] border border-white/10 rounded-2xl p-6 md:p-8 space-y-5"
        >
          <div>
            <label className="block text-white/70 text-sm mb-2">NRP</label>
            <input
              type="text"
              value={nrp}
              onChange={(e) => setNrp(e.target.value)}
              placeholder="Masukkan NRP kamu"
              required
              className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors"
            />
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              required
              className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#3b3bff] hover:bg-[#5c5cff] disabled:opacity-50 text-white font-semibold rounded-xl py-3 text-sm transition-colors"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>

          <p className="text-center text-white/40 text-sm">
            Belum punya akun?{" "}
            <Link href="/register" className="text-[#3b3bff] hover:text-[#5c5cff] transition-colors">
              Daftar sekarang
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
