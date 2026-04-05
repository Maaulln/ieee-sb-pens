export const DIVISIONS = [
  "Education and Research",
  "Human Capital",
  "Public Relations & Partnership",
  "Creative Media & Information",
  "Web Developer",
] as const;

export const EVENT_TYPES = ["Workshop", "Community", "Research", "Development"] as const;

export type UserRole = "anggota" | "koor";

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  nrp: string;
  role: UserRole;
  division: (typeof DIVISIONS)[number] | string;
  photoURL?: string;
  createdAt: string;
  emailVerified?: boolean;
};

export type KasItem = {
  id: string;
  type: "pemasukan" | "pengeluaran";
  amount: number;
  description: string;
  date: string;
  division?: string;
  createdBy: string;
  createdAt: string;
};

export type EventItem = {
  id: string;
  title: string;
  type: (typeof EVENT_TYPES)[number] | string;
  date: string;
  description: string;
  division?: string;
  published: boolean;
  createdAt: string;
};

export type ContributionItem = {
  id: string;
  userId: string;
  eventId: string;
  division?: string;
  hadir: boolean;
  catatan: string;
  createdAt: string;
};

export type AchievementItem = {
  id: string;
  title: string;
  description: string;
  type: "individual" | "tim";
  members: string[];
  division?: string;
  date: string;
  attachment?: string;
  createdAt: string;
};

export function parseEventDate(dateStr: string): number {
  const direct = Date.parse(dateStr);
  if (!Number.isNaN(direct)) {
    return direct;
  }

  const monthMap: Record<string, number> = {
    january: 0,
    february: 1,
    march: 2,
    april: 3,
    may: 4,
    june: 5,
    july: 6,
    august: 7,
    september: 8,
    october: 9,
    november: 10,
    december: 11,
  };

  const parts = dateStr.trim().split(/\s+/);
  if (parts.length === 3) {
    const day = Number(parts[0]);
    const month = monthMap[parts[1].toLowerCase()];
    const year = Number(parts[2]);
    if (!Number.isNaN(day) && month !== undefined && !Number.isNaN(year)) {
      return new Date(year, month, day).getTime();
    }
  }

  return 0;
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}
