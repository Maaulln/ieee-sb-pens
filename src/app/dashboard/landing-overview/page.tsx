"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ActionToast from "@/components/dashboard/ActionToast";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/clientApi";
import { supabase } from "@/lib/supabase";

const inputClass =
  "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors";

type OverviewPairForm = {
  alt: string;
  text: string;
  image: string;
};

export default function LandingOverviewPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const isWebdev = profile?.division === "Web Developer";

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [form, setForm] = useState<{
    label: string;
    title: string;
    pairs: OverviewPairForm[];
    bannerImages: string[];
    bannerAlt: string;
  }>({
    label: "IEEE SB PENS Overview",
    title: "Building Future Engineers with IEEE SB PENS",
    pairs: [
      {
        alt: "IEEE SB PENS student activity",
        text: "IEEE Student Branch PENS is the official representation of the Institute of Electrical and Electronics Engineers (IEEE) at Politeknik Elektronika Negeri Surabaya.",
        image: "",
      },
      {
        alt: "IEEE SB PENS workshop session",
        text: "The organization serves as a platform for students to develop technical expertise, research capabilities, leadership skills, and innovation culture while connecting with the global IEEE network.",
        image: "",
      },
      {
        alt: "IEEE SB PENS collaborative project",
        text: "Through workshops, research collaboration, competitions, and professional activities, IEEE SB PENS empowers members to grow as future engineers, researchers, and technology innovators.",
        image: "",
      },
    ],
    bannerImages: ["", "", ""],
    bannerAlt: "IEEE SB PENS Campus — Politeknik Elektronika Negeri Surabaya",
  });

  const loadOverview = async () => {
    try {
      const data = await apiRequest<{
        data?: {
          label?: string;
          title?: string;
          pairs?: { alt?: string; text?: string; image?: string }[];
          bannerImages?: string[];
          bannerImage?: string;
          bannerAlt?: string;
        } | null;
      }>("/api/dashboard/webdev/overview");
      if (!data.data) return;
      setForm((prev) => ({
        label: data.data?.label || prev.label,
        title: data.data?.title || prev.title,
        pairs:
          data.data?.pairs && data.data.pairs.length >= 3
            ? data.data.pairs.slice(0, 3).map((p, i) => ({
                alt: p.alt || prev.pairs[i]!.alt,
                text: p.text || prev.pairs[i]!.text,
                image: p.image || prev.pairs[i]!.image,
              }))
            : prev.pairs,
        bannerImages: Array.isArray(data.data?.bannerImages)
          ? data.data!.bannerImages!.slice(0, 3).map((item) => String(item || ""))
          : data.data?.bannerImage
            ? [String(data.data.bannerImage), "", ""]
            : prev.bannerImages,
        bannerAlt: data.data?.bannerAlt || prev.bannerAlt,
      }));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!profile) return;
    if (!isWebdev) {
      router.replace("/dashboard");
      return;
    }
    loadOverview();
  }, [profile, isWebdev, router]);

  const uploadOverviewImage = async (target: string, file: File) => {
    if (!file.type.startsWith("image/")) {
      setToast({ message: "File harus berupa gambar.", type: "error" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setToast({ message: "Ukuran file maksimal 5MB.", type: "error" });
      return;
    }

    setUploading(target);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const body = new FormData();
      body.append("file", file);
      body.append("folderType", "overview");
      const res = await fetch("/api/upload/news-image", {
        method: "POST",
        body,
        headers: session ? { Authorization: `Bearer ${session.access_token}` } : undefined,
      });
      const data = (await res.json()) as { secureUrl?: string; error?: string };
      if (!res.ok || !data.secureUrl) throw new Error(data.error || "Gagal upload image.");

      if (target.startsWith("pair-")) {
        const index = Number(target.split("-")[1]);
        setForm((prev) => ({
          ...prev,
          pairs: prev.pairs.map((p, i) => (i === index ? { ...p, image: data.secureUrl! } : p)),
        }));
      } else if (target.startsWith("banner-")) {
        const index = Number(target.split("-")[1]);
        setForm((prev) => ({
          ...prev,
          bannerImages: prev.bannerImages.map((item, i) => (i === index ? data.secureUrl! : item)),
        }));
      }
      setToast({ message: "Gambar overview berhasil diupload.", type: "success" });
    } catch (error: unknown) {
      setToast({ message: error instanceof Error ? error.message : "Gagal upload gambar.", type: "error" });
    } finally {
      setUploading(null);
    }
  };

  const saveOverview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/dashboard/webdev/overview", {
        method: "PATCH",
        body: JSON.stringify({
          ...form,
          bannerImages: form.bannerImages.map((item) => item.trim()).filter(Boolean).slice(0, 3),
        }),
      });
      setToast({ message: "Overview landing berhasil diperbarui.", type: "success" });
    } finally {
      setSaving(false);
    }
  };

  if (!isWebdev) return <p className="text-white/60">Memeriksa akses Web Developer...</p>;

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
        Landing Overview
      </h2>
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 md:p-5 space-y-4">
        <p className="text-xs text-white/60">Update konten About section: judul, deskripsi, alt, dan gambar.</p>

        <form onSubmit={saveOverview} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input className={inputClass} placeholder="Section label" value={form.label} onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))} />
            <input className={inputClass} placeholder="Main title" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          </div>

          {form.pairs.map((pair, index) => (
            <div key={`pair-${index}`} className="rounded-xl border border-white/10 p-3 space-y-2">
              <p className="text-xs text-white/60">Pair {index + 1}</p>
              <input
                className={inputClass}
                placeholder="Alt text"
                value={pair.alt}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    pairs: prev.pairs.map((p, i) => (i === index ? { ...p, alt: e.target.value } : p)),
                  }))
                }
              />
              <textarea
                className={inputClass}
                rows={3}
                placeholder="Paragraph text"
                value={pair.text}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    pairs: prev.pairs.map((p, i) => (i === index ? { ...p, text: e.target.value } : p)),
                  }))
                }
              />
              <input
                className={inputClass}
                placeholder="Image URL"
                value={pair.image}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    pairs: prev.pairs.map((p, i) => (i === index ? { ...p, image: e.target.value } : p)),
                  }))
                }
              />
              <div className="flex flex-col md:flex-row gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    uploadOverviewImage(`pair-${index}`, file);
                  }}
                  className="text-xs text-white/70 file:mr-3 file:rounded-lg file:border-0 file:bg-[#3b3bff] file:px-3 file:py-2 file:text-white"
                />
                <p className="text-xs text-white/55">{uploading === `pair-${index}` ? "Uploading..." : "Auto-upload saat file dipilih."}</p>
              </div>
            </div>
          ))}

          <div className="rounded-xl border border-white/10 p-3 space-y-3">
            <p className="text-xs text-white/60">Banner Slider (maks 3 gambar)</p>
            <input className={inputClass} placeholder="Banner alt text" value={form.bannerAlt} onChange={(e) => setForm((p) => ({ ...p, bannerAlt: e.target.value }))} />
            {form.bannerImages.map((image, index) => (
              <div key={`banner-${index}`} className="rounded-lg border border-white/10 p-2 space-y-2">
                <p className="text-[11px] text-white/50">Banner Slide {index + 1}</p>
                <input
                  className={inputClass}
                  placeholder={`Banner image URL ${index + 1}`}
                  value={image}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      bannerImages: prev.bannerImages.map((item, i) => (i === index ? e.target.value : item)),
                    }))
                  }
                />
                <div className="flex flex-col md:flex-row gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      uploadOverviewImage(`banner-${index}`, file);
                    }}
                    className="text-xs text-white/70 file:mr-3 file:rounded-lg file:border-0 file:bg-[#3b3bff] file:px-3 file:py-2 file:text-white"
                  />
                  <p className="text-xs text-white/55">{uploading === `banner-${index}` ? "Uploading..." : "Auto-upload saat file dipilih."}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-[#3b3bff] hover:bg-[#5c5cff] disabled:opacity-60 text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors"
          >
            {saving ? "Menyimpan..." : "Simpan Overview"}
          </button>
        </form>
      </section>
      {toast && <ActionToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
