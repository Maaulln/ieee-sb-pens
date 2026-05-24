"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { ContributionItem, EventItem, UserProfile } from "@/lib/dashboard";
import ActionToast from "@/components/dashboard/ActionToast";
import FormModal from "@/components/dashboard/FormModal";
import TablePagination from "@/components/dashboard/TablePagination";
import { apiRequest } from "@/lib/clientApi";

const inputClass =
  "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors";

export default function KontribusiPage() {
  const { user, profile } = useAuth();
  const isKoor = profile?.role === "koor";

  const [events, setEvents] = useState<EventItem[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [rows, setRows] = useState<ContributionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [eventFilter, setEventFilter] = useState("all");
  const [userFilter, setUserFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [form, setForm] = useState({
    eventId: "",
    userId: "",
    hadir: true,
    catatan: "",
  });

  const loadAll = useCallback(async () => {
    if (user === null || profile === null) {
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest<{
        events: EventItem[];
        users: UserProfile[];
        rows: ContributionItem[];
      }>("/api/dashboard/kontribusi");
      const eventsMapped = data.events || [];
      const usersMapped = data.users || [];
      const rowsMapped = data.rows || [];

      setEvents(eventsMapped);
      setUsers(usersMapped);
      setRows(rowsMapped);

      if (isKoor && eventsMapped[0] && usersMapped[0]) {
        setForm((prev) => ({
          ...prev,
          eventId: prev.eventId || eventsMapped[0]!.id,
          userId: prev.userId || usersMapped[0]!.uid,
        }));
      }
    } catch {
      setEvents([]);
      setUsers([]);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [user, profile, isKoor]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const koorRows = useMemo(() => {
    let temp = rows;
    if (eventFilter !== "all") {
      temp = temp.filter((row) => row.eventId === eventFilter);
    }
    if (userFilter !== "all") {
      temp = temp.filter((row) => row.userId === userFilter);
    }
    return temp;
  }, [rows, eventFilter, userFilter]);

  const anggotaRows = useMemo(() => {
    if (user === null) {
      return [];
    }

    const eventList = eventFilter === "all" ? events : events.filter((item) => item.id === eventFilter);

    return eventList.map((eventItem) => {
      const found = rows.find((row) => row.userId === user.uid && row.eventId === eventItem.id);
      return {
        id: found?.id || `temp-${eventItem.id}`,
        eventId: eventItem.id,
        userId: user.uid,
        hadir: found?.hadir || false,
        catatan: found?.catatan || "",
        createdAt: found?.createdAt || "",
      };
    });
  }, [events, rows, user, eventFilter]);

  const getEventName = useCallback(
    (id: string) => events.find((item) => item.id === id)?.title || "Event tidak ditemukan",
    [events],
  );
  const getMemberName = useCallback(
    (id: string) => users.find((item) => item.uid === id)?.name || "User tidak ditemukan",
    [users],
  );

  const renderedRows = isKoor ? koorRows : anggotaRows;
  const searchedRows = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return renderedRows;
    return renderedRows.filter((row) => {
      const eventName = getEventName(row.eventId).toLowerCase();
      const memberName = getMemberName(row.userId).toLowerCase();
      const status = row.hadir ? "hadir" : "tidak";
      const note = (row.catatan || "").toLowerCase();
      return eventName.includes(keyword) || memberName.includes(keyword) || status.includes(keyword) || note.includes(keyword);
    });
  }, [renderedRows, search, getEventName, getMemberName]);

  const pagedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return searchedRows.slice(start, start + PAGE_SIZE);
  }, [searchedRows, page]);

  const totalPages = Math.max(1, Math.ceil(searchedRows.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [search, eventFilter, userFilter, rows.length]);

  const upsertContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isKoor) return;

    const result = await apiRequest<{ mode: "create" | "update" }>("/api/dashboard/kontribusi", {
      method: "POST",
      body: JSON.stringify({
        eventId: form.eventId,
        userId: form.userId,
        hadir: form.hadir,
        catatan: form.catatan,
      }),
    });
    setToast({
      message: result.mode === "update" ? "Kontribusi berhasil diperbarui." : "Kontribusi berhasil ditambahkan.",
      type: "success",
    });

    setModalOpen(false);
    await loadAll();
  };

  const updateHadir = async (id: string, hadir: boolean) => {
    if (!isKoor) return;
    await apiRequest(`/api/dashboard/kontribusi/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ hadir }),
    });
    await loadAll();
    setToast({ message: "Status kehadiran berhasil diubah.", type: "success" });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
        Rekap Kontribusi
      </h2>

      {isKoor && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors"
          >
            Input Kontribusi
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
        <p className="text-sm text-white/60">Filter rekap</p>
        <div className={`grid grid-cols-1 ${isKoor ? "md:grid-cols-2" : ""} gap-3`}>
          <select className={inputClass} value={eventFilter} onChange={(e) => setEventFilter(e.target.value)}>
            <option value="all">Semua Event</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>
          {isKoor && (
            <select className={inputClass} value={userFilter} onChange={(e) => setUserFilter(e.target.value)}>
              <option value="all">Semua Anggota</option>
              {users.map((member) => (
                <option key={member.uid} value={member.uid}>
                  {member.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <input
          className={inputClass}
          placeholder="Cari event / anggota / status / catatan"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="md:hidden space-y-3">
        {loading ? (
          <p className="px-4 py-6 text-sm text-white/60">Memuat kontribusi...</p>
        ) : pagedRows.length === 0 ? (
          <p className="px-4 py-6 text-sm text-white/60">Belum ada data kontribusi.</p>
        ) : (
          pagedRows.map((row) => (
            <article key={row.id} className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
              <p className="font-semibold">{getEventName(row.eventId)}</p>
              <p className="text-sm text-white/70">{getMemberName(row.userId)}</p>
              <p className={row.hadir ? "text-green-300 text-sm" : "text-red-300 text-sm"}>
                {row.hadir ? "Hadir" : "Tidak"}
              </p>
              <p className="text-sm text-white/70">{row.catatan || "-"}</p>
              {isKoor && (
                <button
                  type="button"
                  onClick={() => updateHadir(row.id, !row.hadir)}
                  className="text-xs px-2 py-1 rounded-md border border-white/20 text-white/80"
                >
                  Toggle
                </button>
              )}
            </article>
          ))
        )}
      </div>

      <div className="hidden md:block rounded-2xl border border-white/10 overflow-hidden">
        <div className="grid grid-cols-[1.2fr_1.2fr_100px_1fr_120px] gap-2 px-4 py-3 bg-white/5 text-xs uppercase tracking-wider text-white/50">
          <span>Event</span>
          <span>Anggota</span>
          <span>Status</span>
          <span>Catatan</span>
          <span className="text-right">Aksi</span>
        </div>

        {loading ? (
          <p className="px-4 py-6 text-sm text-white/60">Memuat kontribusi...</p>
        ) : pagedRows.length === 0 ? (
          <p className="px-4 py-6 text-sm text-white/60">Belum ada data kontribusi.</p>
        ) : (
          pagedRows.map((row) => (
            <div
              key={row.id}
              className="grid grid-cols-[1.2fr_1.2fr_100px_1fr_120px] gap-2 px-4 py-3 border-t border-white/10 text-sm"
            >
              <span>{getEventName(row.eventId)}</span>
              <span>{getMemberName(row.userId)}</span>
              <span className={row.hadir ? "text-green-300" : "text-red-300"}>{row.hadir ? "Hadir" : "Tidak"}</span>
              <span className="text-white/70">{row.catatan || "-"}</span>
              <div className="text-right">
                {isKoor ? (
                  <button
                    type="button"
                    onClick={() => updateHadir(row.id, !row.hadir)}
                    className="text-xs px-2 py-1 rounded-md border border-white/20 text-white/80"
                  >
                    Toggle
                  </button>
                ) : (
                  <span className="text-xs text-white/40">Read-only</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <TablePagination page={page} totalPages={totalPages} totalItems={searchedRows.length} onPageChange={setPage} />

      <FormModal open={modalOpen} title="Input/Update Kontribusi" onClose={() => setModalOpen(false)}>
        <form onSubmit={upsertContribution} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select
              className={inputClass}
              value={form.eventId}
              onChange={(e) => setForm((prev) => ({ ...prev, eventId: e.target.value }))}
              required
            >
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </select>
            <select
              className={inputClass}
              value={form.userId}
              onChange={(e) => setForm((prev) => ({ ...prev, userId: e.target.value }))}
              required
            >
              {users.map((member) => (
                <option key={member.uid} value={member.uid}>
                  {member.name} - {member.nrp}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[150px_1fr] gap-3">
            <select
              className={inputClass}
              value={form.hadir ? "hadir" : "tidak"}
              onChange={(e) => setForm((prev) => ({ ...prev, hadir: e.target.value === "hadir" }))}
            >
              <option value="hadir">Hadir</option>
              <option value="tidak">Tidak Hadir</option>
            </select>
            <input
              className={inputClass}
              placeholder="Catatan"
              value={form.catatan}
              onChange={(e) => setForm((prev) => ({ ...prev, catatan: e.target.value }))}
            />
          </div>
          <button className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors">
            Simpan
          </button>
        </form>
      </FormModal>
      {toast && <ActionToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
