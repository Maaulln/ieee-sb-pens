"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ActionToast from "@/components/dashboard/ActionToast";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import FormModal from "@/components/dashboard/FormModal";
import TablePagination from "@/components/dashboard/TablePagination";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/clientApi";

const inputClass =
  "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors";

type LandingAchievement = {
  id: string;
  title: string;
  year: string;
  note: string;
  published?: boolean;
  createdByName?: string;
  createdByRole?: string;
  updatedByName?: string;
  updatedByRole?: string;
};

export default function WebDevAchievementsPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const isWebdev = profile?.division === "Web Developer";

  const [items, setItems] = useState<LandingAchievement[]>([]);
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
    title: "",
    year: String(new Date().getFullYear()),
    note: "",
    published: true,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ rows: LandingAchievement[] }>("/api/dashboard/webdev/achievements");
      setItems(data.rows || []);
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
    return items.filter((item) => item.title.toLowerCase().includes(keyword) || item.year.toLowerCase().includes(keyword));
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
    setEditingId(null);
    setModalOpen(false);
    setForm({
      title: "",
      year: String(new Date().getFullYear()),
      note: "",
      published: true,
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await apiRequest(`/api/dashboard/webdev/achievements/${editingId}`, { method: "PATCH", body: JSON.stringify(form) });
      setToast({ message: "Achievement berhasil diperbarui.", type: "success" });
    } else {
      await apiRequest("/api/dashboard/webdev/achievements", { method: "POST", body: JSON.stringify(form) });
      setToast({ message: "Achievement berhasil ditambahkan.", type: "success" });
    }
    resetForm();
    await loadData();
  };

  const startEdit = (item: LandingAchievement) => {
    setEditingId(item.id);
    setModalOpen(true);
    setForm({
      title: item.title,
      year: item.year,
      note: item.note,
      published: Boolean(item.published),
    });
  };

  const removeItem = async (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/dashboard/webdev/achievements/${deleteId}`, { method: "DELETE" });
      setToast({ message: "Achievement berhasil dihapus.", type: "success" });
      setDeleteId(null);
      await loadData();
    } finally {
      setDeleting(false);
    }
  };

  const togglePublish = async (item: LandingAchievement) => {
    await apiRequest(`/api/dashboard/webdev/achievements/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ published: !item.published }),
    });
    setToast({ message: item.published ? "Achievement di-unpublish." : "Achievement dipublish.", type: "success" });
    await loadData();
  };

  if (!isWebdev) return <p className="text-white/60">Memeriksa akses Web Developer...</p>;

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
        WebDev Achievements (Landing)
      </h2>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col md:flex-row gap-3">
        <input
          className={`${inputClass} md:flex-1`}
          placeholder="Cari judul atau tahun..."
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
          Tambah Achievement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {loading ? (
          <p className="text-sm text-white/60">Memuat achievements...</p>
        ) : paged.length === 0 ? (
          <p className="text-sm text-white/60">Belum ada data achievements.</p>
        ) : (
          paged.map((item) => (
            <article key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{item.title}</p>
                <span className={`text-[11px] px-2 py-1 rounded-full border ${item.published ? "border-green-500/40 text-green-300" : "border-amber-500/40 text-amber-300"}`}>
                  {item.published ? "Published" : "Draft"}
                </span>
              </div>
              <p className="text-xs text-[#8ea0ff]">{item.year}</p>
              <p className="text-sm text-white/70">{item.note}</p>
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

      <FormModal open={modalOpen} title={editingId ? "Edit Achievement" : "Tambah Achievement"} onClose={resetForm}>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input className={inputClass} placeholder="Judul achievement" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
            <input className={inputClass} placeholder="Tahun (contoh 2026)" value={form.year} onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))} required />
          </div>
          <textarea className={inputClass} rows={3} placeholder="Deskripsi achievement" value={form.note} onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))} required />
          <label className="flex items-center gap-2 text-sm text-white/80">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))} />
            Publish ke landing page
          </label>
          <button className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors">{editingId ? "Update" : "Simpan"}</button>
        </form>
      </FormModal>
      <ConfirmModal
        open={Boolean(deleteId)}
        title="Hapus Achievement?"
        description="Data achievement yang dihapus tidak bisa dikembalikan."
        loading={deleting}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />
      {toast && <ActionToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
