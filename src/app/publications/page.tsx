"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SectionTag from "@/components/SectionTag";
import { landingPublications } from "@/lib/landingPublications";
import { ArrowUpRight } from "lucide-react";

type PublicationItem = {
  id: string;
  title: string;
  type: string;
  year: string;
  href: string;
};

type PrestasiItem = {
  id: string;
  title: string;
  description?: string;
  type?: string;
  division?: string;
  date?: string;
  attachment?: string;
};

export default function PublicationsPage() {
  const [pubs, setPubs] = useState<PublicationItem[]>([]);
  const [works, setWorks] = useState<PrestasiItem[]>([]);
  const [loadingPubs, setLoadingPubs] = useState(true);
  const [loadingWorks, setLoadingWorks] = useState(true);

  useEffect(() => {
    fetch("/api/public/publications")
      .then((r) => r.json())
      .then((d: { rows?: PublicationItem[] }) => setPubs(d.rows || []))
      .catch(() => setPubs([]))
      .finally(() => setLoadingPubs(false));

    fetch("/api/public/prestasi")
      .then((r) => r.json())
      .then((d: { rows?: PrestasiItem[] }) => setWorks(d.rows || []))
      .catch(() => setWorks([]))
      .finally(() => setLoadingWorks(false));
  }, []);

  const displayedPubs: PublicationItem[] =
    pubs.length > 0
      ? pubs
      : landingPublications.map((p, i) => ({ ...p, id: `fallback-${i}` }));

  return (
    <div className="bg-black min-h-screen">
      <Navbar />

      {/* ── HERO ── */}
      <section className="relative overflow-hidden h-[340px] sm:h-[420px] md:h-[500px] flex items-end">
        <div className="absolute inset-0">
          <Image
            src="/IEEE SB PENS Campus.png"
            alt="IEEE SB PENS Campus"
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black" />
          <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "url('/noise.png')", backgroundSize: "200px" }} />
        </div>
        <div className="relative w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pb-8 md:pb-14">
          <h1
            className="text-white font-black leading-none tracking-tight"
            style={{ fontFamily: "var(--font-orbitron)", fontSize: "clamp(48px, 11vw, 140px)" }}
          >
            PUBLICATIONS
          </h1>
        </div>
      </section>

      {/* ── SCIENTIFIC PUBLICATIONS ── */}
      <section className="py-14 md:py-24 bg-black">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <SectionTag label="Publikasi Ilmiah" />
          <h2
            className="mt-4 text-[clamp(24px,4vw,56px)] font-black text-white tracking-tight"
            style={{ fontFamily: "var(--font-orbitron)" }}
          >
            Scientific Publications
          </h2>

          <div className="mt-8 md:mt-10 flex flex-col gap-4">
            {loadingPubs ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-[20px] border border-white/10 bg-white/[0.02] p-6 animate-pulse h-[100px]" />
              ))
            ) : (
              displayedPubs.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[20px] border border-white/10 bg-white/[0.02] p-5 md:p-6 flex flex-col gap-2 hover:border-white/20 transition-all group"
                >
                  {/* Meta badges */}
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-[6px] rounded-full border border-white/25 text-[12px] text-white/86 leading-none">
                      {item.type}
                    </span>
                    <span className="px-3 py-[6px] rounded-full border border-white/25 text-[12px] text-white/86 leading-none">
                      {item.year}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="mt-1.5 text-white font-bold text-xl md:text-[30px] leading-snug tracking-tight">
                    {item.title}
                  </h3>

                  {/* Link */}
                  {item.href && item.href !== "#" && (
                    <Link
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 self-start flex items-center gap-1.5 text-[#8ea0ff] hover:text-[#b3beff] text-sm transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>Lihat Publikasi</span>
                      <ArrowUpRight size={14} />
                    </Link>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ── MEMBER PROJECTS AND WORKS ── */}
      <section
        className="py-14 md:py-24 border-t border-white/[0.08] relative"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 90% 10%, rgba(41,78,221,0.18) 0%, transparent 70%), #000",
        }}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <SectionTag label="Karya Anggota" />
          <h2
            className="mt-4 text-[clamp(24px,4vw,56px)] font-black text-white tracking-tight"
            style={{ fontFamily: "var(--font-orbitron)" }}
          >
            Member Projects and Works
          </h2>

          <div className="mt-8 md:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
            {loadingWorks ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-[18px] border border-white/10 bg-white/[0.02] overflow-hidden animate-pulse">
                  <div className="aspect-[669/418] bg-white/5" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 w-24 bg-white/10 rounded" />
                    <div className="h-5 w-3/4 bg-white/10 rounded" />
                  </div>
                </div>
              ))
            ) : works.length === 0 ? (
              <p className="text-white/40 text-sm col-span-2">Belum ada karya anggota.</p>
            ) : (
              works.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[18px] border border-white/10 bg-white/[0.02] overflow-hidden flex flex-col group hover:border-white/20 transition-all"
                >
                  {/* Image */}
                  <div className="relative aspect-[669/418] w-full overflow-hidden">
                    <Image
                      src={item.attachment || "/IEEE SB PENS Campus.png"}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  </div>

                  {/* Info */}
                  <div className="p-3.5 md:p-4 flex flex-col gap-1.5">
                    {(item.division || item.type) && (
                      <p className="text-white/58 text-[13px] leading-5">
                        {item.division || item.type}
                      </p>
                    )}
                    <h3 className="text-white font-bold text-lg md:text-2xl leading-snug">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-white/55 text-sm leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
