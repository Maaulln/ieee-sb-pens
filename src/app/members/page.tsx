"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type LandingMember = {
  id: string;
  name: string;
  role: string;
  division: string;
  photoURL?: string;
  photoUrl?: string;
};

export default function MembersPage() {
  const [items, setItems] = useState<LandingMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/public/members");
        const data = (await res.json()) as { rows?: LandingMember[] };
        setItems(data.rows || []);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#08080f] pt-24 md:pt-32 pb-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-3xl md:text-5xl font-black text-white" style={{ fontFamily: "var(--font-orbitron)" }}>
              All Members
            </h1>
            <Link href="/#members" className="text-sm text-white/70 hover:text-white">
              Back to Landing
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {loading ? (
              <p className="text-sm text-white/60">Memuat anggota...</p>
            ) : items.length === 0 ? (
              <p className="text-sm text-white/60">Belum ada anggota publik.</p>
            ) : (
              items.map((member) => (
                <article key={member.id} className="rounded-2xl overflow-hidden border border-white/10 bg-[#0d0d1a]">
                  <div className="relative h-[260px]">
                    <Image
                      src={member.photoURL || member.photoUrl || "/IEEE SB PENS Campus.png"}
                      alt={member.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-white font-semibold">{member.name}</h3>
                    <p className="text-sm text-white/60">{member.role}</p>
                    <p className="text-xs text-white/45 mt-1">{member.division}</p>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
