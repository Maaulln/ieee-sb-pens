"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { DIVISIONS } from "@/lib/dashboard";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    nrp: "",
    password: "",
    confirmPassword: "",
    role: "anggota" as "anggota" | "koor",
    division: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Password tidak cocok.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    setLoading(true);
    try {
      const nrpDoc = await getDoc(doc(db, "nrpIndex", form.nrp.trim()));
      if (nrpDoc.exists()) {
        setError("NRP sudah terdaftar.");
        setLoading(false);
        return;
      }

      const credential = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await sendEmailVerification(credential.user);

      await setDoc(doc(db, "users", credential.user.uid), {
        name: form.name,
        email: form.email,
        nrp: form.nrp,
        role: form.role,
        division: form.division,
        photoURL: "",
        createdAt: new Date().toISOString(),
      });

      await setDoc(doc(db, "publicMembers", credential.user.uid), {
        name: form.name,
        role: form.role === "koor" ? "Koordinator" : "Anggota",
        division: form.division,
        photoURL: "",
      });

      await setDoc(doc(db, "nrpIndex", form.nrp.trim()), {
        email: form.email,
        uid: credential.user.uid,
        createdAt: new Date().toISOString(),
      });

      await auth.signOut();
      setSuccess(true);
    } catch (err: unknown) {
      if (err instanceof FirebaseError) {
        const code = err.code;
        if (code === "auth/email-already-in-use") {
          setError("Email sudah terdaftar.");
        } else if (code === "auth/operation-not-allowed") {
          setError("Email/Password belum diaktifkan di Firebase Authentication.");
        } else if (code === "auth/app-not-authorized") {
          setError("Domain belum diizinkan di Firebase Auth. Tambahkan localhost di Authorized domains.");
        } else if (code === "auth/api-key-not-valid.-please-pass-a-valid-api-key.") {
          setError("API key Firebase tidak valid.");
        } else if (code === "auth/network-request-failed") {
          setError("Gagal koneksi ke Firebase. Cek internet/VPN.");
        } else {
          setError(`Gagal mendaftar: ${code}`);
        }
      } else {
        setError("Gagal mendaftar. Coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#08080f] flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="text-white font-black text-2xl mb-3" style={{ fontFamily: "var(--font-orbitron)" }}>
            Registrasi Berhasil!
          </h2>
          <p className="text-white/60 text-sm mb-6">
            Link verifikasi telah dikirim ke <span className="text-white">{form.email}</span>. Cek inbox kamu dan verifikasi sebelum login.
          </p>
          <Link
            href="/login"
            className="inline-block bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl px-8 py-3 text-sm transition-colors"
          >
            Ke halaman Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08080f] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/">
            <Image src="/logo.png" alt="IEEE SB PENS" width={48} height={48} className="brightness-0 invert mb-3" />
          </Link>
          <h1 className="text-white font-black text-2xl" style={{ fontFamily: "var(--font-orbitron)" }}>
            IEEE SB PENS
          </h1>
          <p className="text-white/50 text-sm mt-1">Buat akun baru</p>
        </div>

        <form
          onSubmit={handleRegister}
          className="bg-[#0d0d1a] border border-white/10 rounded-2xl p-6 md:p-8 space-y-5"
        >
          {/* Name */}
          <div>
            <label className="block text-white/70 text-sm mb-2">Nama Lengkap</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Nama lengkap"
              required
              className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors"
            />
          </div>

          {/* NRP */}
          <div>
            <label className="block text-white/70 text-sm mb-2">NRP</label>
            <input
              type="text"
              name="nrp"
              value={form.nrp}
              onChange={handleChange}
              placeholder="Nomor Registrasi Pokok"
              required
              className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-white/70 text-sm mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="email@example.com"
              required
              className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors"
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-white/70 text-sm mb-2">Role</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full bg-[#0d0d1a] border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#3b3bff] transition-colors"
            >
              <option value="anggota">Anggota</option>
              <option value="koor">Koordinator</option>
            </select>
          </div>

          {/* Division */}
          <div>
            <label className="block text-white/70 text-sm mb-2">Divisi</label>
            <select
              name="division"
              value={form.division}
              onChange={handleChange}
              required
              className="w-full bg-[#0d0d1a] border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#3b3bff] transition-colors"
            >
              <option value="">Pilih divisi</option>
              {DIVISIONS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Password */}
          <div>
            <label className="block text-white/70 text-sm mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimal 6 karakter"
              required
              className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-white/70 text-sm mb-2">Konfirmasi Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Ulangi password"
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
            {loading ? "Memproses..." : "Daftar"}
          </button>

          <p className="text-center text-white/40 text-sm">
            Sudah punya akun?{" "}
            <Link href="/login" className="text-[#3b3bff] hover:text-[#5c5cff] transition-colors">
              Masuk sekarang
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
