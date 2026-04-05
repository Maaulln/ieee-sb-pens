"use client";

import { FormEvent, useEffect, useState } from "react";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword, updateProfile } from "firebase/auth";
import ActionToast from "@/components/dashboard/ActionToast";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { DASHBOARD_THEME_EVENT, DASHBOARD_THEME_KEY, type DashboardTheme } from "@/lib/theme";
import { apiRequest } from "@/lib/clientApi";

const themeOptions: { value: DashboardTheme; label: string; description: string }[] = [
  { value: "ieee-dark", label: "IEEE Dark", description: "Tema default gelap." },
  { value: "ieee-light", label: "IEEE Light", description: "Versi terang yang tetap nyaman dilihat." },
];

type ToastState = {
  message: string;
  type: "success" | "error";
} | null;

export default function DashboardSettingsPage() {
  const { user, profile } = useAuth();

  const [name, setName] = useState("");
  const [selectedTheme, setSelectedTheme] = useState<DashboardTheme>("ieee-dark");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [savingTheme, setSavingTheme] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name || "");
  }, [profile]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem(DASHBOARD_THEME_KEY) as DashboardTheme | null;
    if (saved === "ieee-dark" || saved === "ieee-light") {
      setSelectedTheme(saved);
    }
  }, []);

  const showToast = (message: string, type: "success" | "error") => setToast({ message, type });

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const cleanedName = name.trim();
    if (!cleanedName) {
      showToast("Nama wajib diisi.", "error");
      return;
    }

    setSavingProfile(true);
    try {
      await apiRequest("/api/dashboard/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: cleanedName }),
      });
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: cleanedName });
      }
      showToast("Profil berhasil diperbarui.", "success");
    } catch {
      showToast("Gagal memperbarui profil.", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadPhoto = async (photoFile: File) => {
    if (!profile) return;
    if (!photoFile.type.startsWith("image/")) {
      showToast("File harus berupa gambar.", "error");
      return;
    }
    if (photoFile.size > 5 * 1024 * 1024) {
      showToast("Ukuran foto maksimal 5MB.", "error");
      return;
    }

    setUploadingPhoto(true);
    setUploadProgress(0);
    try {
      const body = new FormData();
      body.append("file", photoFile);
      body.append("uid", profile.uid);

      setUploadProgress(20);
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 45000);
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch("/api/upload/profile", {
        method: "POST",
        body,
        signal: controller.signal,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      window.clearTimeout(timeoutId);
      setUploadProgress(85);

      const data = (await response.json()) as { secureUrl?: string; error?: string };
      if (!response.ok || !data.secureUrl) {
        throw new Error(data.error || "upload_failed");
      }
      const photoURL = data.secureUrl;

      await apiRequest("/api/dashboard/profile", {
        method: "PATCH",
        body: JSON.stringify({ photoURL }),
      });
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL });
      }

      showToast("Foto profil berhasil diupload.", "success");
      setUploadProgress(100);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("abort") || message.includes("timeout")) {
        showToast("Upload timeout. Coba file lebih kecil atau cek koneksi internet.", "error");
      } else if (message.includes("Cloudinary belum dikonfigurasi")) {
        showToast("Cloudinary env server belum diset.", "error");
      } else {
        showToast("Gagal upload foto profil.", "error");
      }
    } finally {
      setUploadingPhoto(false);
      setTimeout(() => setUploadProgress(0), 600);
    }
  };

  const handleSaveTheme = () => {
    setSavingTheme(true);
    try {
      localStorage.setItem(DASHBOARD_THEME_KEY, selectedTheme);
      document.documentElement.setAttribute("data-dashboard-theme", selectedTheme);
      window.dispatchEvent(new Event(DASHBOARD_THEME_EVENT));
      showToast("Tema dashboard diperbarui.", "success");
    } catch {
      showToast("Gagal menyimpan tema.", "error");
    } finally {
      setSavingTheme(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast("Semua field password wajib diisi.", "error");
      return;
    }
    if (newPassword.length < 6) {
      showToast("Password baru minimal 6 karakter.", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("Konfirmasi password tidak cocok.", "error");
      return;
    }

    setSavingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Password berhasil diubah.", "success");
    } catch {
      showToast("Gagal ubah password. Cek password lama kamu.", "error");
    } finally {
      setSavingPassword(false);
    }
  };

  if (!profile || !user) {
    return <p className="text-white/60">Memuat settings...</p>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
        Settings
      </h2>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 md:p-5">
        <h3 className="font-semibold text-lg">Edit Profile</h3>
        <form onSubmit={handleSaveProfile} className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama lengkap"
            className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors"
          />
          <input
            value={profile.nrp}
            disabled
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white/60 text-sm"
          />
          <input
            value={profile.email}
            disabled
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white/60 text-sm md:col-span-2"
          />
          <input
            value={profile.division || "-"}
            disabled
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white/60 text-sm md:col-span-2"
          />
          <button
            type="submit"
            disabled={savingProfile}
            className="bg-[#3b3bff] hover:bg-[#5c5cff] disabled:opacity-60 text-white font-semibold rounded-xl py-3 px-6 text-sm transition-colors w-fit"
          >
            {savingProfile ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 md:p-5">
        <h3 className="font-semibold text-lg">Upload Foto Profil</h3>
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              handleUploadPhoto(file);
            }}
            className="text-xs text-white/70 file:mr-3 file:rounded-lg file:border-0 file:bg-[#3b3bff] file:px-3 file:py-2 file:text-white"
          />
          <p className="text-sm text-white/60">{uploadingPhoto ? `Uploading ${uploadProgress}%...` : "Auto-upload saat file dipilih."}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 md:p-5">
        <h3 className="font-semibold text-lg">Tema Dashboard</h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {themeOptions.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setSelectedTheme(item.value)}
              className={`text-left rounded-xl border px-4 py-3 transition-colors ${
                selectedTheme === item.value
                  ? "border-[#3b3bff] bg-[#0d0d2a]"
                  : "border-white/15 bg-white/5 hover:bg-white/10"
              }`}
            >
              <p className="font-semibold text-sm">{item.label}</p>
              <p className="text-xs text-white/60 mt-1">{item.description}</p>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSaveTheme}
          disabled={savingTheme}
          className="mt-4 bg-[#3b3bff] hover:bg-[#5c5cff] disabled:opacity-60 text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors"
        >
          {savingTheme ? "Menyimpan..." : "Simpan Tema"}
        </button>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 md:p-5">
        <h3 className="font-semibold text-lg">Ganti Password</h3>
        <form onSubmit={handleChangePassword} className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Password saat ini"
            className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Password baru"
            className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Konfirmasi password baru"
            className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors md:col-span-2"
          />
          <button
            type="submit"
            disabled={savingPassword}
            className="bg-[#3b3bff] hover:bg-[#5c5cff] disabled:opacity-60 text-white font-semibold rounded-xl py-3 px-6 text-sm transition-colors w-fit"
          >
            {savingPassword ? "Memproses..." : "Update Password"}
          </button>
        </form>
      </section>

      {toast && <ActionToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
