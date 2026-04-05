"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SectionTag from "./SectionTag";

type LandingMember = {
  id: string;
  name: string;
  role: string;
  division: string;
  photoURL?: string;
  photoUrl?: string;
};

export default function MembersSection() {
  const [members, setMembers] = useState<LandingMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/public/members");
        const data = (await res.json()) as { rows?: LandingMember[] };
        const rows = (data.rows || []).map((d) => {
          const item = d as Omit<LandingMember, "id"> & { id: string };
          return {
            ...item,
            photoURL: item.photoURL || item.photoUrl || "",
          };
        });
        setMembers(rows);
      } catch {
        setMembers([]);
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  return (
    <section id="members" className="py-14 md:py-24 relative overflow-hidden">
      <div className="absolute inset-0">
        <Image src="/bg-member.png" alt="" fill sizes="100vw" className="object-cover" aria-hidden="true" priority loading="eager" />
        <div className="absolute inset-0 bg-[#0a0a30]/60" />
      </div>

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <SectionTag label="Members" />

        <h2
          className="mt-8 md:mt-10 text-[clamp(28px,5vw,72px)] font-black text-white leading-[1.05] max-w-[840px]"
          style={{ fontFamily: "var(--font-orbitron)" }}
        >
          Our Member and Organization Structure
        </h2>

        <div className="mt-8 md:mt-12 flex gap-4 md:gap-5 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
          {loading ? (
            <div className="rounded-2xl border border-white/15 bg-white/10 px-6 py-5 text-white/70 text-sm">Memuat anggota...</div>
          ) : members.length === 0 ? (
            <div className="rounded-2xl border border-white/15 bg-white/10 px-6 py-5 text-white/70 text-sm">Belum ada anggota publik.</div>
          ) : (
            members.slice(0, 6).map((member) => (
              <article
                key={member.id}
                className="shrink-0 w-[220px] sm:w-[260px] md:w-[300px] rounded-xl md:rounded-2xl overflow-hidden group"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  backdropFilter: "blur(16px)",
                  WebkitBackdropFilter: "blur(16px)",
                  border: "1px solid rgba(255,255,255,0.15)",
                }}
              >
                <div className="relative h-[220px] sm:h-[280px] md:h-[330px] overflow-hidden">
                  <Image
                    src={member.photoURL || "/IEEE SB PENS Campus.png"}
                    alt={member.name}
                    fill
                    sizes="(max-width: 640px) 220px, (max-width: 768px) 260px, 300px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute inset-0 bg-[#3b3bff]/10" />
                </div>

                <div
                  className="px-4 py-3 md:px-5 md:py-4"
                  style={{ background: "rgba(255,255,255,0.05)", borderTop: "1px solid rgba(255,255,255,0.1)" }}
                >
                  <h3 className="text-white font-bold text-sm md:text-base">{member.name}</h3>
                  <p className="text-white/50 text-xs md:text-sm mt-0.5">{member.role}</p>
                  <p className="text-white/40 text-[11px] mt-1">{member.division}</p>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="mt-6 md:mt-8 flex items-center gap-4">
          <span className="text-white/70 text-sm font-medium shrink-0">{members.length}+ Members</span>
          <div className="flex-1 h-[1px] bg-white/20" />
          <Link href="/members" className="flex items-center gap-2 text-white/70 hover:text-white text-sm transition-colors shrink-0 group">
            <span>See All</span>
            <span className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center group-hover:border-white/60 transition-colors">
              <ArrowUpRight size={14} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
