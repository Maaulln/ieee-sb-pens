"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { AchievementItem, UserProfile } from "@/lib/dashboard";
import ActionToast from "@/components/dashboard/ActionToast";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import FormModal from "@/components/dashboard/FormModal";
import TablePagination from "@/components/dashboard/TablePagination";
import { apiRequest } from "@/lib/clientApi";

const inputClass =
  "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors";

export default function PrestasiPage() {
  const { profile } = useAuth();
  const isKoor = profile?.role === "koor";

  const [items, setItems] = useState<AchievementItem[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "individual" as "individual" | "tim",
    members: [] as string[],
    date: new Date().toISOString().slice(0, 10),
    attachment: "",
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ items: AchievementItem[]; users: UserProfile[] }>("/api/dashboard/prestasi");
      const prestasi = (data.items || []).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
      setItems(prestasi);
      setUsers(data.users || []);
    } catch {
      setItems([]);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const resetForm = () => {
    setEditingId(null);
    setModalOpen(false);
    setForm({
      title: "",
      description: "",
      type: "individual",
      members: [],
      date: new Date().toISOString().slice(0, 10),
      attachment: "",
    });
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isKoor) return;

    const payload: Record<string, unknown> = {
      title: form.title,
      description: form.description,
      type: form.type,
      members: form.members,
      date: new Date(form.date).toISOString(),
      attachment: form.attachment || "",
    };

    if (editingId) {
      await apiRequest(`/api/dashboard/prestasi/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setToast({ message: "Prestasi berhasil diperbarui.", type: "success" });
    } else {
      await apiRequest("/api/dashboard/prestasi", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setToast({ message: "Prestasi berhasil ditambahkan.", type: "success" });
    }

    resetForm();
    await loadAll();
  };

  const startEdit = (item: AchievementItem) => {
    setEditingId(item.id);
    setModalOpen(true);
    setForm({
      title: item.title,
      description: item.description,
      type: item.type,
      members: item.members || [],
      date: item.date.slice(0, 10),
      attachment: item.attachment || "",
    });
  };

  const removeItem = async (id: string) => {
    if (!isKoor) return;
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/dashboard/prestasi/${deleteId}`, { method: "DELETE" });
      await loadAll();
      setDeleteId(null);
      setToast({ message: "Prestasi berhasil dihapus.", type: "success" });
    } finally {
      setDeleting(false);
    }
  };

  const toggleMember = (uid: string) => {
    setForm((prev) => ({
      ...prev,
      members: prev.members.includes(uid) ? prev.members.filter((item) => item !== uid) : [...prev.members, uid],
    }));
  };

  const mapMemberNames = useCallback(
    (memberIds: string[]) => {
      if (!isKoor) {
        return `${memberIds.length} anggota`;
      }

      return memberIds
        .map((id) => users.find((userItem) => userItem.uid === id)?.name)
        .filter(Boolean)
        .join(", ");
    },
    [isKoor, users],
  );

  const searchedItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter((item) => {
      const memberNames = mapMemberNames(item.members || []).toLowerCase();
      return (
        item.title.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword) ||
        item.type.toLowerCase().includes(keyword) ||
        item.date.toLowerCase().includes(keyword) ||
        memberNames.includes(keyword)
      );
    });
  }, [items, search, mapMemberNames]);

  const pagedItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return searchedItems.slice(start, start + PAGE_SIZE);
  }, [searchedItems, page]);

  const totalPages = Math.max(1, Math.ceil(searchedItems.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [search, items.length]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
        Prestasi Anggota
      </h2>

      {isKoor && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setModalOpen(true);
            }}
            className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors"
          >
            Tambah Prestasi
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <input
          className={inputClass}
          placeholder="Cari judul / deskripsi / tipe / anggota"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="text-sm text-white/60">Memuat data prestasi...</p>
      ) : pagedItems.length === 0 ? (
        <p className="text-sm text-white/60">Belum ada data prestasi.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pagedItems.map((item) => (
            <article key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <span className="text-xs px-2 py-1 rounded-full border border-white/20 text-white/70 uppercase">{item.type}</span>
              </div>
              <p className="text-sm text-white/70">{item.description}</p>
              <p className="text-xs text-white/50">Tanggal: {new Date(item.date).toLocaleDateString("id-ID")}</p>
              <p className="text-xs text-white/50">Anggota: {mapMemberNames(item.members || []) || "-"}</p>
              {item.attachment && (
                <a href={item.attachment} target="_blank" rel="noreferrer" className="text-xs text-[#8ea0ff] hover:underline">
                  Lihat attachment
                </a>
              )}

              {isKoor && (
                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="text-xs px-2 py-1 rounded-md border border-white/20 text-white/80"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-lg px-2 py-1 text-xs transition-colors"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <TablePagination page={page} totalPages={totalPages} totalItems={searchedItems.length} onPageChange={setPage} />

      <FormModal open={modalOpen} title={editingId ? "Edit Prestasi" : "Tambah Prestasi"} onClose={resetForm}>
        <form onSubmit={submitForm} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              className={inputClass}
              placeholder="Judul prestasi"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              required
            />
            <select
              className={inputClass}
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as "individual" | "tim" }))}
            >
              <option value="individual">Individual</option>
              <option value="tim">Tim</option>
            </select>
          </div>
          <textarea
            className={inputClass}
            placeholder="Deskripsi"
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            required
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="date"
              className={inputClass}
              value={form.date}
              onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
              required
            />
            <input
              className={inputClass}
              placeholder="Attachment URL (opsional)"
              value={form.attachment}
              onChange={(e) => setForm((prev) => ({ ...prev, attachment: e.target.value }))}
            />
          </div>
          <div className="border border-white/10 rounded-xl p-3">
            <p className="text-xs text-white/50 mb-2">Pilih anggota yang terlibat</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
              {users.map((member) => (
                <label key={member.uid} className="flex items-center gap-2 text-sm border border-white/10 rounded-lg px-3 py-2">
                  <input
                    type="checkbox"
                    checked={form.members.includes(member.uid)}
                    onChange={() => toggleMember(member.uid)}
                  />
                  <span>
                    {member.name} ({member.nrp})
                  </span>
                </label>
              ))}
            </div>
          </div>
          <button className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors">
            {editingId ? "Update" : "Simpan"}
          </button>
        </form>
      </FormModal>
      <ConfirmModal
        open={Boolean(deleteId)}
        title="Hapus Prestasi?"
        description="Data prestasi yang dihapus tidak dapat dikembalikan."
        loading={deleting}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />
      {toast && <ActionToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
