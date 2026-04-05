"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { formatRupiah, type KasItem } from "@/lib/dashboard";
import ActionToast from "@/components/dashboard/ActionToast";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import FormModal from "@/components/dashboard/FormModal";
import TablePagination from "@/components/dashboard/TablePagination";
import { apiRequest } from "@/lib/clientApi";

const inputClass =
  "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#3b3bff] transition-colors";

export default function KasPage() {
  const { profile, user } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<KasItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    type: "pemasukan" as "pemasukan" | "pengeluaran",
    amountText: "",
    description: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const isKoor = profile?.role === "koor";
  const formatRupiahInput = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (!digits) return "";
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const parseRupiahInput = (value: string) => {
    const digits = value.replace(/\D/g, "");
    return Number(digits || "0");
  };

  const loadKas = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ rows: KasItem[] }>("/api/dashboard/kas");
      const mapped = (data.rows || []).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
      setTransactions(mapped);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile && !isKoor) {
      router.replace("/dashboard");
      return;
    }

    if (isKoor) {
      loadKas();
    }
  }, [profile, isKoor, router]);

  const filteredTransactions = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return transactions.filter((item) => {
      const dt = new Date(item.date);
      const day = dt.toISOString().slice(0, 10);
      const startOk = !startDate || day >= startDate;
      const endOk = !endDate || day <= endDate;
      const searchOk =
        !keyword ||
        item.description.toLowerCase().includes(keyword) ||
        item.type.toLowerCase().includes(keyword) ||
        String(item.amount).includes(keyword);
      return startOk && endOk && searchOk;
    });
  }, [transactions, startDate, endDate, search]);

  const pagedTransactions = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredTransactions.slice(start, start + PAGE_SIZE);
  }, [filteredTransactions, page]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / PAGE_SIZE));

  const saldo = useMemo(() => {
    return filteredTransactions.reduce((sum, item) => {
      return item.type === "pemasukan" ? sum + Number(item.amount) : sum - Number(item.amount);
    }, 0);
  }, [filteredTransactions]);

  const financeAnalytics = useMemo(() => {
    const income = filteredTransactions
      .filter((item) => item.type === "pemasukan")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const expense = filteredTransactions
      .filter((item) => item.type === "pengeluaran")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const net = income - expense;
    const avgExpense = filteredTransactions.filter((item) => item.type === "pengeluaran").length
      ? Math.round(expense / filteredTransactions.filter((item) => item.type === "pengeluaran").length)
      : 0;

    const sorted = [...filteredTransactions].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
    const monthly: Record<string, { income: number; expense: number }> = {};
    for (const item of sorted) {
      const dt = new Date(item.date);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
      if (!monthly[key]) monthly[key] = { income: 0, expense: 0 };
      if (item.type === "pemasukan") monthly[key].income += Number(item.amount || 0);
      if (item.type === "pengeluaran") monthly[key].expense += Number(item.amount || 0);
    }
    const monthlyRows = Object.entries(monthly)
      .map(([month, val]) => ({ month, ...val, net: val.income - val.expense }))
      .sort((a, b) => b.month.localeCompare(a.month))
      .slice(0, 4);

    return {
      income,
      expense,
      net,
      avgExpense,
      txCount: filteredTransactions.length,
      monthlyRows,
    };
  }, [filteredTransactions]);

  const expenseRatio = useMemo(() => {
    if (financeAnalytics.income <= 0) return 0;
    return Math.min(100, Math.round((financeAnalytics.expense / financeAnalytics.income) * 100));
  }, [financeAnalytics.income, financeAnalytics.expense]);

  const maxMonthlyValue = useMemo(() => {
    if (financeAnalytics.monthlyRows.length === 0) return 1;
    return Math.max(
      ...financeAnalytics.monthlyRows.map((row) => Math.max(Number(row.income || 0), Number(row.expense || 0), 1)),
    );
  }, [financeAnalytics.monthlyRows]);

  useEffect(() => {
    setPage(1);
  }, [startDate, endDate, search, transactions.length]);

  if (!isKoor) {
    return <p className="text-white/60">Memeriksa hak akses...</p>;
  }

  const resetForm = () => {
    setEditingId(null);
    setModalOpen(false);
    setForm({
      type: "pemasukan",
      amountText: "",
      description: "",
      date: new Date().toISOString().slice(0, 10),
    });
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      type: form.type,
      amount: parseRupiahInput(form.amountText),
      description: form.description,
      date: new Date(form.date).toISOString(),
      division: profile?.division || "",
      createdBy: user?.uid || "",
      createdAt: new Date().toISOString(),
    };

    if (editingId) {
      await apiRequest(`/api/dashboard/kas/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setToast({ message: "Transaksi berhasil diperbarui.", type: "success" });
    } else {
      await apiRequest("/api/dashboard/kas", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setToast({ message: "Transaksi berhasil ditambahkan.", type: "success" });
    }

    resetForm();
    await loadKas();
  };

  const startEdit = (item: KasItem) => {
    setEditingId(item.id);
    setModalOpen(true);
    setForm({
      type: item.type,
      amountText: formatRupiahInput(String(item.amount)),
      description: item.description,
      date: item.date.slice(0, 10),
    });
  };

  const removeItem = async (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/dashboard/kas/${deleteId}`, { method: "DELETE" });
      await loadKas();
      setDeleteId(null);
      setToast({ message: "Transaksi berhasil dihapus.", type: "success" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#141438] via-[#11112d] to-[#0d0d1a] p-5 md:p-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/50">Financial Dashboard</p>
            <h2 className="text-2xl md:text-3xl font-black mt-2" style={{ fontFamily: "var(--font-orbitron)" }}>
              Manajemen Kas
            </h2>
            <p className="text-sm text-white/60 mt-1">Monitoring pemasukan, pengeluaran, dan cashflow divisi secara real-time.</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-black/20 px-4 py-3 min-w-[260px]">
            <p className="text-xs text-white/50">Saldo Aktif</p>
            <p className={`text-2xl font-black mt-1 ${saldo >= 0 ? "text-[#8ea0ff]" : "text-red-300"}`} style={{ fontFamily: "var(--font-orbitron)" }}>
              {formatRupiah(saldo)}
            </p>
            <p className="text-xs text-white/50 mt-1">Berdasarkan filter transaksi saat ini</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        <MetricCard label="Total Pemasukan" value={formatRupiah(financeAnalytics.income)} color="text-green-300" />
        <MetricCard label="Total Pengeluaran" value={formatRupiah(financeAnalytics.expense)} color="text-red-300" />
        <MetricCard
          label="Net Cashflow"
          value={formatRupiah(financeAnalytics.net)}
          color={financeAnalytics.net >= 0 ? "text-green-300" : "text-red-300"}
        />
        <MetricCard label="Rata-rata Pengeluaran" value={formatRupiah(financeAnalytics.avgExpense)} color="text-white" />
        <MetricCard label="Jumlah Transaksi" value={String(financeAnalytics.txCount)} color="text-white" />
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-[1.3fr_1fr] gap-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 md:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Control Panel</p>
              <p className="text-xs text-white/55">Atur rentang tanggal, cari transaksi, dan tambah data baru.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setModalOpen(true);
              }}
              className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors w-full md:w-auto"
            >
              Tambah Transaksi
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input type="date" className={inputClass} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <input type="date" className={inputClass} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            <input
              className={inputClass}
              placeholder="Cari deskripsi / tipe / nominal"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 md:p-5 space-y-3">
          <p className="text-sm font-semibold">Expense Ratio</p>
          <p className="text-xs text-white/55">Persentase pengeluaran terhadap pemasukan dalam filter aktif.</p>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-amber-300 to-red-400" style={{ width: `${expenseRatio}%` }} />
          </div>
          <div className="flex items-center justify-between text-xs text-white/60">
            <span>{formatRupiah(financeAnalytics.expense)}</span>
            <span>{expenseRatio}%</span>
          </div>
          <p className="text-xs text-white/50">
            {financeAnalytics.income <= 0 ? "Belum ada pemasukan pada rentang ini." : "Semakin kecil rasio, kondisi kas semakin sehat."}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 md:p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-sm font-semibold">Monthly Trend</p>
            <p className="text-xs text-white/55">Perbandingan pemasukan dan pengeluaran 4 bulan terakhir.</p>
          </div>
        </div>

        {financeAnalytics.monthlyRows.length === 0 ? (
          <p className="text-sm text-white/50">Belum ada data bulanan.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {financeAnalytics.monthlyRows.map((row) => {
              const incomeWidth = Math.max(8, Math.round((Number(row.income || 0) / maxMonthlyValue) * 100));
              const expenseWidth = Math.max(8, Math.round((Number(row.expense || 0) / maxMonthlyValue) * 100));
              return (
                <div key={row.month} className="rounded-xl border border-white/10 bg-[#0d0d1a] p-3">
                  <p className="text-xs text-white/55">{row.month}</p>
                  <div className="mt-3 space-y-2">
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-white/65">
                        <span>Pemasukan</span>
                        <span>{formatRupiah(row.income)}</span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full mt-1 overflow-hidden">
                        <div className="h-full bg-green-400" style={{ width: `${incomeWidth}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-white/65">
                        <span>Pengeluaran</span>
                        <span>{formatRupiah(row.expense)}</span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full mt-1 overflow-hidden">
                        <div className="h-full bg-red-400" style={{ width: `${expenseWidth}%` }} />
                      </div>
                    </div>
                  </div>
                  <p className={`text-sm font-semibold mt-3 ${row.net >= 0 ? "text-green-300" : "text-red-300"}`}>{formatRupiah(row.net)}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Daftar Transaksi</p>
            <p className="text-xs text-white/55">Menampilkan {filteredTransactions.length} transaksi sesuai filter.</p>
          </div>
        </div>

        <div className="md:hidden space-y-3">
        {loading ? (
          <p className="px-4 py-6 text-sm text-white/60">Memuat data kas...</p>
        ) : pagedTransactions.length === 0 ? (
          <p className="px-4 py-6 text-sm text-white/60">Belum ada transaksi.</p>
        ) : (
          pagedTransactions.map((item) => (
            <article key={item.id} className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
              <p className="font-semibold">{item.description}</p>
              <p className="text-sm text-white/70">{new Date(item.date).toLocaleDateString("id-ID")}</p>
              <p className={item.type === "pemasukan" ? "text-green-300 text-sm" : "text-red-300 text-sm"}>{item.type}</p>
              <p className="text-sm">{formatRupiah(Number(item.amount || 0))}</p>
              <div className="pt-1 flex gap-2">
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
            </article>
          ))
        )}
        </div>

        <div className="hidden md:block rounded-2xl border border-white/10 overflow-hidden">
          <div className="grid grid-cols-[140px_1.6fr_140px_1fr_120px] gap-3 px-4 py-3 bg-white/5 text-xs uppercase tracking-wider text-white/50">
            <span>Tanggal</span>
            <span>Keterangan</span>
            <span>Tipe</span>
            <span>Nominal</span>
            <span className="text-right">Aksi</span>
          </div>

          {loading ? (
            <p className="px-4 py-6 text-sm text-white/60">Memuat data kas...</p>
          ) : pagedTransactions.length === 0 ? (
            <p className="px-4 py-6 text-sm text-white/60">Belum ada transaksi.</p>
          ) : (
            pagedTransactions.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[140px_1.6fr_140px_1fr_120px] gap-3 px-4 py-3 border-t border-white/10 text-sm hover:bg-white/[0.03]"
              >
                <span className="text-white/75">{new Date(item.date).toLocaleDateString("id-ID")}</span>
                <span className="text-white/90">{item.description}</span>
                <span className={item.type === "pemasukan" ? "text-green-300" : "text-red-300"}>{item.type}</span>
                <span>{formatRupiah(Number(item.amount || 0))}</span>
                <div className="text-right space-x-2">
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
              </div>
            ))
          )}
        </div>
      </section>

      <TablePagination page={page} totalPages={totalPages} totalItems={filteredTransactions.length} onPageChange={setPage} />

      <FormModal open={modalOpen} title={editingId ? "Edit Transaksi" : "Tambah Transaksi"} onClose={resetForm}>
        <form onSubmit={submitForm} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select
              className={inputClass}
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as "pemasukan" | "pengeluaran" }))}
            >
              <option value="pemasukan">Pemasukan</option>
              <option value="pengeluaran">Pengeluaran</option>
            </select>
            <input
              className={inputClass}
              type="text"
              inputMode="numeric"
              placeholder="Nominal (contoh: 20.000)"
              value={form.amountText}
              onChange={(e) => setForm((prev) => ({ ...prev, amountText: formatRupiahInput(e.target.value) }))}
              required
            />
          </div>
          <input
            className={inputClass}
            type="date"
            value={form.date}
            onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
            required
          />
          <input
            className={inputClass}
            placeholder="Keterangan"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            required
          />
          <button className="bg-[#3b3bff] hover:bg-[#5c5cff] text-white font-semibold rounded-xl py-2.5 px-4 text-sm transition-colors">
            {editingId ? "Update" : "Simpan"}
          </button>
        </form>
      </FormModal>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Hapus Transaksi?"
        description="Transaksi yang dihapus tidak dapat dikembalikan."
        loading={deleting}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />

      {toast && <ActionToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function MetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#0d0d1a] p-4">
      <p className="text-[11px] text-white/45 uppercase tracking-wider">{label}</p>
      <p className={`text-lg md:text-xl font-semibold mt-2 ${color}`}>{value}</p>
    </div>
  );
}
