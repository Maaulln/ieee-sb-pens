"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { DIVISIONS, type UserProfile } from "@/lib/dashboard";
import ActionToast from "@/components/dashboard/ActionToast";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import FormModal from "@/components/dashboard/FormModal";
import TablePagination from "@/components/dashboard/TablePagination";
import { apiRequest } from "@/lib/clientApi";

type MemberRow = UserProfile & { docId: string };

const inputClass =
  "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors";

export default function AnggotaPage() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<MemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<{
    name: string;
    nrp: string;
    email: string;
    role: "anggota" | "koor";
    division: string;
  }>({
    name: "",
    nrp: "",
    email: "",
    role: "anggota",
    division: DIVISIONS[0],
  });

  const isKoor = profile?.role === "koor";

  const loadMembers = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ rows: MemberRow[] }>("/api/dashboard/anggota");
      setRows(data.rows || []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile) {
      setForm((prev) => ({ ...prev, division: profile.division || DIVISIONS[0] }));
      loadMembers();
    }
  }, [profile, isKoor]);

  const filtered = useMemo(() => {
    if (!profile) return [];
    const keyword = search.trim().toLowerCase();
    return rows
      .filter((row) => row.division === profile.division)
      .filter((row) => {
        if (!keyword) return true;
        return (
          row.name.toLowerCase().includes(keyword) ||
          row.nrp.toLowerCase().includes(keyword) ||
          row.email.toLowerCase().includes(keyword) ||
          row.role.toLowerCase().includes(keyword)
        );
      });
  }, [rows, profile, search]);

  const pagedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [search, rows.length]);

  const resetForm = () => {
    setForm({ name: "", nrp: "", email: "", role: "anggota", division: DIVISIONS[0] });
    setEditingId(null);
    setModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isKoor) return;

    if (editingId) {
      await apiRequest(`/api/dashboard/anggota/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      setToast({ message: "Data anggota berhasil diperbarui.", type: "success" });
    } else {
      await apiRequest("/api/dashboard/anggota", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setToast({ message: "Anggota baru berhasil ditambahkan.", type: "success" });
    }

    resetForm();
    await loadMembers();
  };

  const handleEdit = (row: MemberRow) => {
    setEditingId(row.docId);
    setForm({
      name: row.name,
      nrp: row.nrp,
      email: row.email,
      role: row.role,
      division: profile?.division || row.division || DIVISIONS[0],
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!isKoor) return;
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/dashboard/anggota/${deleteId}`, { method: "DELETE" });
      await loadMembers();
      setDeleteId(null);
      setToast({ message: "Data anggota berhasil dihapus.", type: "success" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
        Manajemen Anggota
      </h2>

      {isKoor && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 md:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <p className="text-sm text-white/60">Tambah/Edit data anggota divisi {profile?.division}</p>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setModalOpen(true);
              }}
              className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors"
            >
              Tambah Anggota
            </button>
          </div>
          <input
            className={inputClass}
            placeholder="Cari nama / NRP / email / role"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {!isKoor && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <input
            className={inputClass}
            placeholder="Cari nama / NRP / email / role"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      <div className="md:hidden space-y-3">
        {loading ? (
          <p className="px-4 py-6 text-white/60 text-sm">Memuat data anggota...</p>
        ) : pagedRows.length === 0 ? (
          <p className="px-4 py-6 text-white/60 text-sm">Tidak ada anggota untuk ditampilkan.</p>
        ) : (
          pagedRows.map((row) => (
            <article key={row.docId} className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
              <p className="font-semibold">{row.name}</p>
              <p className="text-sm text-white/70">NRP: {row.nrp}</p>
              <p className="text-sm text-white/70">Divisi: {row.division}</p>
              <p className="text-sm text-white/70 capitalize">Role: {row.role}</p>
              <div className="pt-1 flex gap-2">
                {isKoor ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleEdit(row)}
                      className="text-xs px-2 py-1 rounded-md border border-white/20 text-white/80"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(row.docId)}
                      className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-lg px-2 py-1 text-xs transition-colors"
                    >
                      Hapus
                    </button>
                  </>
                ) : (
                  <span className="text-xs text-white/40">Read-only</span>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      <div className="hidden md:block rounded-2xl border border-white/10 overflow-hidden">
        <div className="grid grid-cols-[1.3fr_1fr_1fr_100px] md:grid-cols-[1.5fr_1fr_1.5fr_1fr_130px] gap-2 px-4 py-3 bg-white/5 text-xs uppercase tracking-wider text-white/50">
          <span>Nama</span>
          <span>NRP</span>
          <span className="hidden md:block">Divisi</span>
          <span>Role</span>
          <span className="text-right">Aksi</span>
        </div>

        {loading ? (
          <p className="px-4 py-6 text-white/60 text-sm">Memuat data anggota...</p>
        ) : pagedRows.length === 0 ? (
          <p className="px-4 py-6 text-white/60 text-sm">Tidak ada anggota untuk ditampilkan.</p>
        ) : (
          pagedRows.map((row) => (
            <div
              key={row.docId}
              className="grid grid-cols-[1.3fr_1fr_1fr_100px] md:grid-cols-[1.5fr_1fr_1.5fr_1fr_130px] gap-2 px-4 py-3 border-t border-white/10 text-sm"
            >
              <div>
                <p>{row.name}</p>
                <p className="text-xs text-white/50 md:hidden">{row.division}</p>
              </div>
              <span className="text-white/70">{row.nrp}</span>
              <span className="text-white/70 hidden md:block">{row.division}</span>
              <span className="capitalize text-white/80">{row.role}</span>
              <div className="text-right space-x-2">
                {isKoor ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleEdit(row)}
                      className="text-xs px-2 py-1 rounded-md border border-white/20 text-white/80"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(row.docId)}
                      className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-lg px-2 py-1 text-xs transition-colors"
                    >
                      Hapus
                    </button>
                  </>
                ) : (
                  <span className="text-xs text-white/40">Read-only</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <TablePagination page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />

      <FormModal open={modalOpen} title={editingId ? "Edit Anggota" : "Tambah Anggota"} onClose={resetForm}>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            className={inputClass}
            placeholder="Nama"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
          <input
            className={inputClass}
            placeholder="NRP"
            value={form.nrp}
            onChange={(e) => setForm((prev) => ({ ...prev, nrp: e.target.value }))}
            required
          />
          <input
            className={inputClass}
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            required
          />
          <select
            className={inputClass}
            value={form.role}
            onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value as "anggota" | "koor" }))}
          >
            <option value="anggota">Anggota</option>
            <option value="koor">Koordinator</option>
          </select>
          <button className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors md:col-span-2">
            {editingId ? "Update" : "Tambah"}
          </button>
        </form>
      </FormModal>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Hapus Anggota?"
        description="Data anggota yang dihapus tidak dapat dikembalikan."
        loading={deleting}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />

      {toast && <ActionToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
