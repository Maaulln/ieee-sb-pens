"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  HandCoins,
  LayoutDashboard,
  Landmark,
  Medal,
  Menu,
  Newspaper,
  BookText,
  Settings,
  Trophy,
  Users,
  UserSquare2,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { DASHBOARD_THEME_EVENT, DASHBOARD_THEME_KEY, type DashboardTheme } from "@/lib/theme";

type SidebarLink = { href: string; label: string; icon: React.ComponentType<{ size?: number }> };

const baseLinks: SidebarLink[] = [
  { href: "/dashboard", label: "Dashboard Overview", icon: LayoutDashboard },
  { href: "/dashboard/anggota", label: "Manajemen Anggota", icon: Users },
  { href: "/dashboard/kontribusi", label: "Rekap Kontribusi", icon: UserSquare2 },
  { href: "/dashboard/prestasi", label: "Prestasi Anggota", icon: Trophy },
  { href: "/dashboard/events", label: "Events & Workshop", icon: CalendarDays },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];
const isDevBypassEmailVerification =
  process.env.NEXT_PUBLIC_DEV_BYPASS_EMAIL_VERIFICATION === "true";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);

  const isKoor = profile?.role === "koor";
  const isWebdev = profile?.division === "Web Developer";

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }

    if (!loading && user && !user.emailVerified && !isDevBypassEmailVerification) {
      logout().finally(() => {
        router.replace("/");
      });
    }
  }, [loading, user, router, logout]);

  useEffect(() => {
    const applyTheme = () => {
      if (typeof window === "undefined") return;
      const savedTheme = localStorage.getItem(DASHBOARD_THEME_KEY) as DashboardTheme | null;
      const nextTheme: DashboardTheme = savedTheme === "ieee-light" ? savedTheme : "ieee-dark";
      document.documentElement.setAttribute("data-dashboard-theme", nextTheme);
    };

    applyTheme();
    window.addEventListener(DASHBOARD_THEME_EVENT, applyTheme);
    window.addEventListener("storage", applyTheme);
    return () => {
      window.removeEventListener(DASHBOARD_THEME_EVENT, applyTheme);
      window.removeEventListener("storage", applyTheme);
    };
  }, []);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#08080f] text-white grid place-items-center">
        <p className="text-white/60">Memuat dashboard...</p>
      </div>
    );
  }

  const webdevLinks = isWebdev
    ? ([
        { href: "/dashboard/landing-overview", label: "Landing Overview", icon: Landmark },
        { href: "/dashboard/news", label: "Manajemen News", icon: Newspaper },
        { href: "/dashboard/achievements", label: "Manajemen Achievements", icon: Medal },
      ] as SidebarLink[])
    : [];

  const links = isKoor
    ? [
        baseLinks[0],
        baseLinks[1],
        { href: "/dashboard/kas", label: "Manajemen Kas", icon: HandCoins },
        { href: "/dashboard/publications", label: "Manajemen Publications", icon: BookText },
        ...webdevLinks,
        ...baseLinks.slice(2),
      ]
    : [baseLinks[0], baseLinks[1], ...webdevLinks, ...baseLinks.slice(2)];

  return (
    <div className="min-h-screen bg-[var(--dashboard-bg)] text-white">
      <div className="w-full min-h-screen">
        <div
          className={`grid grid-cols-1 ${
            desktopSidebarCollapsed ? "lg:grid-cols-[88px_minmax(0,1fr)]" : "lg:grid-cols-[280px_minmax(0,1fr)]"
          } min-h-screen`}
        >
          <aside
            className="hidden lg:block p-3 md:p-4 border-r border-white/10 h-screen sticky top-0 overflow-y-auto"
            style={{
              background: "rgba(255,255,255,0.07)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              borderRight: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            <SidebarContent
              links={links}
              pathname={pathname}
              collapsed={desktopSidebarCollapsed}
              showBrand
              onNavigate={() => {}}
              onLogout={async () => {
                await logout();
                router.replace("/");
              }}
            />
          </aside>

          <main className="bg-[var(--dashboard-surface)] min-h-screen overflow-hidden">
            <div className="border-b border-white/10 px-5 md:px-7 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden w-9 h-9 rounded-lg border border-white/15 bg-white/5 grid place-items-center text-white/80 hover:text-white"
                  aria-label="Buka sidebar"
                >
                  <Menu size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setDesktopSidebarCollapsed((v) => !v)}
                  className="hidden lg:grid w-9 h-9 rounded-lg border border-white/15 bg-white/5 place-items-center text-white/80 hover:text-white"
                  aria-label="Toggle sidebar desktop"
                >
                  {desktopSidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
                </button>
                <div>
                  <p className="text-sm text-white/50">Login sebagai</p>
                  <p className="text-sm md:text-base font-semibold text-white">
                    {profile?.name || user.email} ({profile?.role || "anggota"})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-xs md:text-sm text-white/50">{profile?.division || "Tanpa divisi"}</p>
              </div>
            </div>
            <div className="p-5 md:p-7">{children}</div>
          </main>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            aria-label="Tutup sidebar"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            className="absolute left-0 top-0 bottom-0 w-[86%] max-w-[320px] p-4 border-r border-white/10"
            style={{
              background: "var(--dashboard-drawer)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Image src="/logo.png" alt="IEEE SB PENS" width={28} height={28} className="brightness-0 invert" />
                <h2 className="text-base font-black" style={{ fontFamily: "var(--font-orbitron)" }}>
                  IEEE SB PENS
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-8 h-8 rounded-lg border border-white/15 bg-white/5 grid place-items-center"
                aria-label="Tutup"
              >
                <X size={16} />
              </button>
            </div>
            <SidebarContent
              links={links}
              pathname={pathname}
              collapsed={false}
              showBrand={false}
              onNavigate={() => setMobileMenuOpen(false)}
              onLogout={async () => {
                await logout();
                setMobileMenuOpen(false);
                router.replace("/");
              }}
            />
          </aside>
        </div>
      )}
    </div>
  );
}

function SidebarContent({
  links,
  pathname,
  collapsed,
  showBrand = true,
  onNavigate,
  onLogout,
}: {
  links: SidebarLink[];
  pathname: string;
  collapsed: boolean;
  showBrand?: boolean;
  onNavigate: () => void;
  onLogout: () => Promise<void>;
}) {
  return (
    <>
      {showBrand && (
        <div className={`mb-5 flex items-center ${collapsed ? "justify-center" : "gap-3 px-1"}`}>
          <Image src="/logo.png" alt="IEEE SB PENS" width={32} height={32} className="brightness-0 invert shrink-0" />
          {!collapsed && (
            <h1 className="text-sm font-black leading-tight" style={{ fontFamily: "var(--font-orbitron)" }}>
              IEEE SB PENS
            </h1>
          )}
        </div>
      )}
      <nav className="space-y-2">
        {links.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              className={`rounded-xl transition-colors border flex items-center ${
                collapsed ? "justify-center w-12 h-12 mx-auto" : "gap-3 px-4 py-2.5 text-sm"
              } ${
                active ? "bg-[#0d0d2a] border-[#3b3bff] text-white" : "bg-white/5 border-white/10 text-white/70 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={onLogout}
        className={`mt-5 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 rounded-xl transition-colors ${
          collapsed ? "w-12 h-12 mx-auto text-xs" : "w-full py-2.5 text-sm"
        }`}
      >
        {collapsed ? "Out" : "Logout"}
      </button>
    </>
  );
}
