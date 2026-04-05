"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { EVENT_TYPES, parseEventDate, type EventItem } from "@/lib/dashboard";
import ActionToast from "@/components/dashboard/ActionToast";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import FormModal from "@/components/dashboard/FormModal";
import TablePagination from "@/components/dashboard/TablePagination";
import { apiRequest } from "@/lib/clientApi";

const inputClass =
  "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors";

export default function EventsPage() {
  const { profile } = useAuth();
  const isKoor = profile?.role === "koor";

  const [items, setItems] = useState<EventItem[]>([]);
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
    title: string;
    type: string;
    date: string;
    description: string;
    published: boolean;
  }>({
    title: "",
    type: EVENT_TYPES[0],
    date: "",
    description: "",
    published: false,
  });
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const formatEventDate = (inputDate: string) => {
    const dt = new Date(inputDate);
    if (Number.isNaN(dt.getTime())) return inputDate;
    return `${dt.getDate()} ${monthNames[dt.getMonth()]} ${dt.getFullYear()}`;
  };

  const toInputDateValue = (rawDate: string) => {
    const direct = new Date(rawDate);
    if (!Number.isNaN(direct.getTime())) {
      return direct.toISOString().slice(0, 10);
    }

    const parts = rawDate.trim().split(/\s+/);
    if (parts.length === 3) {
      const day = Number(parts[0]);
      const monthIndex = monthNames.findIndex((m) => m.toLowerCase() === parts[1].toLowerCase());
      const year = Number(parts[2]);
      if (!Number.isNaN(day) && monthIndex >= 0 && !Number.isNaN(year)) {
        const dt = new Date(year, monthIndex, day);
        return dt.toISOString().slice(0, 10);
      }
    }

    return "";
  };

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ rows: EventItem[] }>("/api/dashboard/events");
      const mapped = (data.rows || [])
      .sort((a, b) => parseEventDate(b.date) - parseEventDate(a.date));
      setItems(mapped);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [isKoor, profile?.division]);

  const resetForm = () => {
    setEditingId(null);
    setModalOpen(false);
    setForm({
      title: "",
      type: EVENT_TYPES[0],
      date: "",
      description: "",
      published: false,
    });
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isKoor) return;

    const payload = {
      title: form.title,
      type: form.type,
      date: formatEventDate(form.date),
      description: form.description,
      published: form.published,
    };

    if (editingId) {
      await apiRequest(`/api/dashboard/events/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setToast({ message: "Event berhasil diperbarui.", type: "success" });
    } else {
      await apiRequest("/api/dashboard/events", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setToast({ message: "Event berhasil ditambahkan.", type: "success" });
    }

    resetForm();
    await loadEvents();
  };

  const startEdit = (item: EventItem) => {
    setEditingId(item.id);
    setModalOpen(true);
    setForm({
      title: item.title,
      type: item.type,
      date: toInputDateValue(item.date),
      description: item.description,
      published: Boolean(item.published),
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
      await apiRequest(`/api/dashboard/events/${deleteId}`, { method: "DELETE" });
      await loadEvents();
      setDeleteId(null);
      setToast({ message: "Event berhasil dihapus.", type: "success" });
    } finally {
      setDeleting(false);
    }
  };

  const togglePublish = async (item: EventItem) => {
    if (!isKoor) return;
    await apiRequest(`/api/dashboard/events/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ published: !item.published }),
    });
    await loadEvents();
    setToast({ message: item.published ? "Event di-unpublish." : "Event berhasil dipublish.", type: "success" });
  };

  const searchedItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter((item) => {
      return (
        item.title.toLowerCase().includes(keyword) ||
        item.type.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword) ||
        item.date.toLowerCase().includes(keyword) ||
        (item.published ? "published" : "draft").includes(keyword)
      );
    });
  }, [items, search]);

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
        Events & Workshop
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
            Tambah Event
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <input
          className={inputClass}
          placeholder="Cari judul / tipe / status / tanggal"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="text-sm text-white/60">Memuat events...</p>
        ) : pagedItems.length === 0 ? (
          <p className="text-sm text-white/60">Belum ada event.</p>
        ) : (
          pagedItems.map((item) => (
            <article key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-1 rounded-full border border-white/20 text-white/70 uppercase">{item.type}</span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full border ${
                      item.published
                        ? "border-green-500/40 text-green-300 bg-green-500/10"
                        : "border-amber-500/40 text-amber-300 bg-amber-500/10"
                    }`}
                  >
                    {item.published ? "Published" : "Draft"}
                  </span>
                </div>
              </div>

              <p className="text-sm text-white/70">{item.description}</p>
              <p className="text-xs text-white/50">Tanggal: {item.date}</p>

              {isKoor ? (
                <div className="pt-1 flex gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => togglePublish(item)}
                    className="text-xs px-2 py-1 rounded-md border border-white/20 text-white/80"
                  >
                    {item.published ? "Unpublish" : "Publish"}
                  </button>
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
              ) : (
                <p className="text-xs text-white/40">Read-only untuk anggota</p>
              )}
            </article>
          ))
        )}
      </div>

      <TablePagination page={page} totalPages={totalPages} totalItems={searchedItems.length} onPageChange={setPage} />

      <FormModal open={modalOpen} title={editingId ? "Edit Event" : "Tambah Event"} onClose={resetForm}>
        <form onSubmit={submitForm} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              className={inputClass}
              placeholder="Judul event"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              required
            />
            <select
              className={inputClass}
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
            >
              {EVENT_TYPES.map((eventType) => (
                <option key={eventType} value={eventType}>
                  {eventType}
                </option>
              ))}
            </select>
          </div>
          <input
            className={inputClass}
            type="date"
            value={form.date}
            onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
            required
          />
          <p className="text-xs text-white/50">Tanggal akan disimpan otomatis dalam format `DD Month YYYY`.</p>
          <textarea
            className={inputClass}
            placeholder="Deskripsi"
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            required
          />
          <label className="flex items-center gap-2 text-sm text-white/80">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm((prev) => ({ ...prev, published: e.target.checked }))}
            />
            Publish ke landing page Recent Activity
          </label>
          <button className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors">
            {editingId ? "Update" : "Simpan"}
          </button>
        </form>
      </FormModal>
      <ConfirmModal
        open={Boolean(deleteId)}
        title="Hapus Event?"
        description="Event yang dihapus tidak dapat dikembalikan."
        loading={deleting}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />
      {toast && <ActionToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
