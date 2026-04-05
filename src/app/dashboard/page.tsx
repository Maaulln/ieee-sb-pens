"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { formatRupiah } from "@/lib/dashboard";
import { apiRequest } from "@/lib/clientApi";

type KoorStats = {
  totalAnggota: number;
  saldoKas: number;
  eventAktif: number;
  totalPrestasi: number;
  totalEvents: number;
  publishedEvents: number;
  totalTransaksiKas: number;
  divisionBreakdown: Record<string, number>;
};

type AnggotaStats = {
  joinedEvents: number;
  personalAchievements: number;
};

export default function DashboardOverviewPage() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [koorStats, setKoorStats] = useState<KoorStats | null>(null);
  const [anggotaStats, setAnggotaStats] = useState<AnggotaStats | null>(null);

  const isKoor = profile?.role === "koor";

  useEffect(() => {
    const run = async () => {
      if (user === null || profile === null) {
        return;
      }

      setLoading(true);
      try {
        const data = await apiRequest<
          | ({
              role: "koor";
            } & KoorStats)
          | {
              role: "anggota";
              joinedEvents: number;
              personalAchievements: number;
            }
        >("/api/dashboard/overview");

        if (data.role === "koor") {
          setKoorStats({
            totalAnggota: data.totalAnggota,
            saldoKas: data.saldoKas,
            eventAktif: data.eventAktif,
            totalPrestasi: data.totalPrestasi,
            totalEvents: data.totalEvents,
            publishedEvents: data.publishedEvents,
            totalTransaksiKas: data.totalTransaksiKas,
            divisionBreakdown: data.divisionBreakdown,
          });
        } else {
          setAnggotaStats({
            joinedEvents: data.joinedEvents,
            personalAchievements: data.personalAchievements,
          });
        }
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [user, profile, isKoor]);

  const divisionEntries = useMemo(() => Object.entries(koorStats?.divisionBreakdown || {}), [koorStats]);

  if (loading) {
    return <p className="text-white/60">Mengambil ringkasan dashboard...</p>;
  }

  if (profile === null) {
    return <p className="text-red-300">Profil pengguna belum ditemukan di Firestore.</p>;
  }

  if (isKoor && koorStats) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
          Overview Koordinator
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Total Anggota" value={String(koorStats.totalAnggota)} />
          <StatCard label="Saldo Kas" value={formatRupiah(koorStats.saldoKas)} />
          <StatCard label="Event Aktif" value={String(koorStats.eventAktif)} />
          <StatCard label="Total Prestasi" value={String(koorStats.totalPrestasi)} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <StatCard label="Total Event Tersimpan" value={String(koorStats.totalEvents)} />
          <StatCard label="Event Published" value={String(koorStats.publishedEvents)} />
          <StatCard label="Total Transaksi Kas" value={String(koorStats.totalTransaksiKas)} />
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <h3 className="font-semibold mb-3">Breakdown Anggota per Divisi</h3>
          <div className="space-y-2">
            {divisionEntries.map(([division, total]) => (
              <div key={division} className="flex items-center justify-between text-sm border border-white/10 rounded-lg px-3 py-2">
                <span className="text-white/70">{division}</span>
                <span className="font-semibold">{total}</span>
              </div>
            ))}
            {divisionEntries.length === 0 && <p className="text-sm text-white/50">Belum ada data anggota.</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
        Overview Anggota
      </h2>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-semibold text-lg">Profil Saya</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-sm">
          <ProfileRow label="Nama" value={profile.name} />
          <ProfileRow label="NRP" value={profile.nrp} />
          <ProfileRow label="Email" value={profile.email} />
          <ProfileRow label="Divisi" value={profile.division || "-"} />
          <ProfileRow label="Role" value={profile.role} />
          <ProfileRow label="Status Email" value={profile.emailVerified ? "Terverifikasi" : "Belum verifikasi"} />
        </div>
        <p className="text-xs text-white/50 mt-4">Edit profil, upload foto, ganti password, dan tema ada di menu Settings.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard label="Total Event Diikuti" value={String(anggotaStats?.joinedEvents || 0)} />
        <StatCard label="Jumlah Prestasi" value={String(anggotaStats?.personalAchievements || 0)} />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <p className="text-xs text-white/50 uppercase tracking-wider">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-white/10 rounded-lg px-3 py-2">
      <p className="text-white/50 text-xs">{label}</p>
      <p className="font-medium mt-1">{value}</p>
    </div>
  );
}
