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

type PublicationItem = {
  id: string;
  title: string;
  type: string;
  year: string;
  href: string;
  published?: boolean;
  createdByName?: string;
  createdByRole?: string;
  updatedByName?: string;
  updatedByRole?: string;
};

export default function PublicationsDashboardPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const isKoor = profile?.role === "koor";

  const [items, setItems] = useState<PublicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [form, setForm] = useState({
    title: "",
    type: "",
    year: String(new Date().getFullYear()),
    href: "#",
    published: true,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ rows: PublicationItem[] }>("/api/dashboard/publications");
      setItems(data.rows || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!profile) return;
    if (!isKoor) {
      router.replace("/dashboard");
      return;
    }
    loadData();
  }, [profile, isKoor, router]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.type.toLowerCase().includes(keyword) ||
        item.year.toLowerCase().includes(keyword),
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
    setEditingId(null);
    setModalOpen(false);
    setForm({
      title: "",
      type: "",
      year: String(new Date().getFullYear()),
      href: "#",
      published: true,
    });
  };

  const startEdit = (item: PublicationItem) => {
    setEditingId(item.id);
    setModalOpen(true);
    setForm({
      title: item.title,
      type: item.type,
      year: item.year,
      href: item.href || "#",
      published: Boolean(item.published),
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await apiRequest(`/api/dashboard/publications/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      setToast({ message: "Publication berhasil diperbarui.", type: "success" });
    } else {
      await apiRequest("/api/dashboard/publications", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setToast({ message: "Publication berhasil ditambahkan.", type: "success" });
    }
    resetForm();
    await loadData();
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/dashboard/publications/${deleteId}`, { method: "DELETE" });
      setDeleteId(null);
      setToast({ message: "Publication berhasil dihapus.", type: "success" });
      await loadData();
    } finally {
      setDeleting(false);
    }
  };

  const togglePublish = async (item: PublicationItem) => {
    await apiRequest(`/api/dashboard/publications/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ published: !item.published }),
    });
    setToast({ message: item.published ? "Publication di-unpublish." : "Publication dipublish.", type: "success" });
    await loadData();
  };

  if (!isKoor) return <p className="text-white/60">Memeriksa akses koordinator...</p>;

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
        Manajemen Publications
      </h2>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col md:flex-row gap-3">
        <input
          className={`${inputClass} md:flex-1`}
          placeholder="Cari judul, tipe, tahun..."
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
          Tambah Publication
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {loading ? (
          <p className="text-sm text-white/60">Memuat publications...</p>
        ) : paged.length === 0 ? (
          <p className="text-sm text-white/60">Belum ada data publications.</p>
        ) : (
          paged.map((item) => (
            <article key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{item.title}</p>
                <span
                  className={`text-[11px] px-2 py-1 rounded-full border ${
                    item.published ? "border-green-500/40 text-green-300" : "border-amber-500/40 text-amber-300"
                  }`}
                >
                  {item.published ? "Published" : "Draft"}
                </span>
              </div>
              <p className="text-xs text-white/55">{item.type} • {item.year}</p>
              <p className="text-xs text-[#8ea0ff] break-all">{item.href || "#"}</p>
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
                <button
                  type="button"
                  onClick={() => setDeleteId(item.id)}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-lg px-2 py-1 text-xs transition-colors"
                >
                  Hapus
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      <TablePagination page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />

      <FormModal open={modalOpen} title={editingId ? "Edit Publication" : "Tambah Publication"} onClose={resetForm}>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input className={inputClass} placeholder="Judul publication" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
            <input className={inputClass} placeholder="Type (Research Brief / Module)" value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input className={inputClass} placeholder="Tahun (2026)" value={form.year} onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))} required />
            <input className={inputClass} placeholder="Link publikasi (https://...)" value={form.href} onChange={(e) => setForm((p) => ({ ...p, href: e.target.value }))} />
          </div>
          <label className="flex items-center gap-2 text-sm text-white/80">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))} />
            Publish ke landing page
          </label>
          <button className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors">
            {editingId ? "Update" : "Simpan"}
          </button>
        </form>
      </FormModal>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Hapus Publication?"
        description="Data publication yang dihapus tidak bisa dikembalikan."
        loading={deleting}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />
      {toast && <ActionToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
