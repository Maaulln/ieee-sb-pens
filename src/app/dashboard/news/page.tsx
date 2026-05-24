"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ActionToast from "@/components/dashboard/ActionToast";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import FormModal from "@/components/dashboard/FormModal";
import TablePagination from "@/components/dashboard/TablePagination";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/clientApi";
import { supabase } from "@/lib/supabase";

const inputClass =
  "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors";

type NewsItem = {
  id: string;
  badge: string;
  title: string;
  description?: string;
  date: string;
  image?: string;
  images?: string[];
  published?: boolean;
  createdByName?: string;
  createdByRole?: string;
  updatedByName?: string;
  updatedByRole?: string;
};

export default function WebDevNewsPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const isWebdev = profile?.division === "Web Developer";

  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const PAGE_SIZE = 8;

  const [form, setForm] = useState({
    badge: "NEWS",
    title: "",
    description: "",
    date: new Date().toISOString().slice(0, 10),
    images: ["", "", ""],
    published: true,
  });
  const [uploadingImageIndex, setUploadingImageIndex] = useState<number | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ rows: NewsItem[] }>("/api/dashboard/webdev/news");
      setItems((data.rows || []).sort((a, b) => Date.parse(b.date) - Date.parse(a.date)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!profile) return;
    if (!isWebdev) {
      router.replace("/dashboard");
      return;
    }
    loadData();
  }, [profile, isWebdev, router]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.badge.toLowerCase().includes(keyword) ||
        (item.description || "").toLowerCase().includes(keyword),
    );
  }, [items, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [search, items.length]);

  const resetForm = () => {
    setModalOpen(false);
    setEditingId(null);
    setForm({
      badge: "NEWS",
      title: "",
      description: "",
      date: new Date().toISOString().slice(0, 10),
      images: ["", "", ""],
      published: true,
    });
  };

  const uploadFileToCloudinary = async (file: File): Promise<string> => {
    const { data: { session } } = await supabase.auth.getSession();
    const body = new FormData();
    body.append("file", file);
    body.append("folderType", "news");
    const res = await fetch("/api/upload/news-image", {
      method: "POST",
      body,
      headers: session ? { Authorization: `Bearer ${session.access_token}` } : undefined,
    });
    const data = (await res.json()) as { secureUrl?: string; error?: string };
    if (!res.ok || !data.secureUrl) throw new Error(data.error || "Gagal upload image.");
    return data.secureUrl;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        badge: form.badge,
        title: form.title,
        description: form.description,
        date: new Date(form.date).toISOString(),
        images: form.images.map((item) => item.trim()).filter(Boolean).slice(0, 3),
        published: form.published,
      };

      if (editingId) {
        await apiRequest(`/api/dashboard/webdev/news/${editingId}`, { method: "PATCH", body: JSON.stringify(payload) });
        setToast({ message: "News berhasil diperbarui.", type: "success" });
      } else {
        await apiRequest("/api/dashboard/webdev/news", { method: "POST", body: JSON.stringify(payload) });
        setToast({ message: "News berhasil ditambahkan.", type: "success" });
      }
      resetForm();
      await loadData();
    } catch (error: unknown) {
      setToast({ message: error instanceof Error ? error.message : "Gagal menyimpan news.", type: "error" });
    } finally {
      setUploadingImageIndex(null);
    }
  };

  const startEdit = (item: NewsItem) => {
    setEditingId(item.id);
    setModalOpen(true);
    setForm({
      badge: item.badge,
      title: item.title,
      description: item.description || "",
      date: item.date.slice(0, 10),
      images: [
        item.images?.[0] || item.image || "",
        item.images?.[1] || "",
        item.images?.[2] || "",
      ],
      published: Boolean(item.published),
    });
  };

  const uploadNewsImage = async (index: number, imageFile: File) => {
    if (!imageFile.type.startsWith("image/")) {
      setToast({ message: "File harus berupa gambar.", type: "error" });
      return;
    }
    if (imageFile.size > 5 * 1024 * 1024) {
      setToast({ message: "Ukuran file maksimal 5MB.", type: "error" });
      return;
    }

    setUploadingImageIndex(index);
    try {
      const uploadedUrl = await uploadFileToCloudinary(imageFile);
      setForm((p) => ({
        ...p,
        images: p.images.map((item, i) => (i === index ? uploadedUrl : item)),
      }));
      setToast({ message: `Gambar slot ${index + 1} berhasil diupload.`, type: "success" });
    } catch (error: unknown) {
      setToast({ message: error instanceof Error ? error.message : "Gagal upload gambar.", type: "error" });
    } finally {
      setUploadingImageIndex(null);
    }
  };

  const removeItem = async (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/dashboard/webdev/news/${deleteId}`, { method: "DELETE" });
      setToast({ message: "News berhasil dihapus.", type: "success" });
      setDeleteId(null);
      await loadData();
    } finally {
      setDeleting(false);
    }
  };

  const togglePublish = async (item: NewsItem) => {
    await apiRequest(`/api/dashboard/webdev/news/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ published: !item.published }),
    });
    setToast({ message: item.published ? "News di-unpublish." : "News dipublish.", type: "success" });
    await loadData();
  };

  if (!isWebdev) return <p className="text-white/60">Memeriksa akses Web Developer...</p>;

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
        WebDev News (Landing)
      </h2>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col md:flex-row gap-3">
        <input
          className={`${inputClass} md:flex-1`}
          placeholder="Cari judul, badge, atau deskripsi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setModalOpen(true);
          }}
          className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors"
        >
          Tambah News
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="text-sm text-white/60">Memuat news...</p>
        ) : paged.length === 0 ? (
          <p className="text-sm text-white/60">Belum ada data news.</p>
        ) : (
          paged.map((item) => (
            <article key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{item.title}</p>
                <span className={`text-[11px] px-2 py-1 rounded-full border ${item.published ? "border-green-500/40 text-green-300" : "border-amber-500/40 text-amber-300"}`}>
                  {item.published ? "Published" : "Draft"}
                </span>
              </div>
              <p className="text-xs text-white/55">
                {item.badge} • {new Date(item.date).toLocaleDateString("id-ID")}
              </p>
              {item.description && <p className="text-sm text-white/70 line-clamp-2">{item.description}</p>}
              <p className="text-xs text-white/55">Total gambar: {(item.images?.filter(Boolean).length || 0) || (item.image ? 1 : 0)}</p>
              <p className="text-[11px] text-white/45">
                Submit: {item.createdByName || "-"} ({item.createdByRole || "-"}) • Update: {item.updatedByName || "-"} ({item.updatedByRole || "-"})
              </p>
              <div className="pt-1 flex gap-2 flex-wrap">
                <button type="button" onClick={() => togglePublish(item)} className="text-xs px-2 py-1 rounded-md border border-white/20 text-white/80">
                  {item.published ? "Unpublish" : "Publish"}
                </button>
                <button type="button" onClick={() => startEdit(item)} className="text-xs px-2 py-1 rounded-md border border-white/20 text-white/80">
                  Edit
                </button>
                <button type="button" onClick={() => removeItem(item.id)} className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-lg px-2 py-1 text-xs transition-colors">
                  Hapus
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      <TablePagination page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />

      <FormModal open={modalOpen} title={editingId ? "Edit News" : "Tambah News"} onClose={resetForm}>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input className={inputClass} placeholder="Badge (PROGRAM/RESEARCH)" value={form.badge} onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))} required />
            <input className={inputClass} type="date" value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} required />
          </div>
          <input className={inputClass} placeholder="Judul news" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
          <textarea className={inputClass} rows={3} placeholder="Deskripsi news" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-3">
            <p className="text-xs text-white/55">Gambar News (maks 3 slide)</p>
            {form.images.map((image, index) => (
              <div key={`image-slot-${index}`} className="rounded-lg border border-white/10 p-2 space-y-2">
                <p className="text-[11px] text-white/50">Slide {index + 1}</p>
                <input
                  className={inputClass}
                  placeholder={`Image URL Slide ${index + 1}`}
                  value={image}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      images: p.images.map((item, i) => (i === index ? e.target.value : item)),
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
                      uploadNewsImage(index, file);
                    }}
                    className="text-xs text-white/70 file:mr-3 file:rounded-lg file:border-0 file:bg-[#3b3bff] file:px-3 file:py-2 file:text-white"
                  />
                  <p className="text-xs text-white/55">
                    {uploadingImageIndex === index ? "Uploading..." : "Auto-upload saat file dipilih."}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm text-white/80">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))} />
            Publish ke landing page
          </label>
          <button disabled={uploadingImageIndex !== null} className="bg-[#3b3bff] hover:bg-[#5c5cff] disabled:opacity-60 text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors">{editingId ? "Update" : "Simpan"}</button>
        </form>
      </FormModal>
      <ConfirmModal
        open={Boolean(deleteId)}
        title="Hapus News?"
        description="Data news yang dihapus tidak bisa dikembalikan."
        loading={deleting}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />
      {toast && <ActionToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
