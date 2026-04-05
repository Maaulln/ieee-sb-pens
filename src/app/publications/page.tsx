"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { landingPublications } from "@/lib/landingPublications";

type PublicationItem = {
  id: string;
  title: string;
  type: string;
  year: string;
  href: string;
  published?: boolean;
};

export default function PublicationsPage() {
  const [items, setItems] = useState<PublicationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/public/publications");
        const data = (await res.json()) as { rows?: PublicationItem[] };
        setItems(data.rows || []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  const rows =
    items.length > 0
      ? items
      : landingPublications.map((item, index) => ({ ...item, id: `fallback-${index + 1}`, published: true }));

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#08080f] pt-24 md:pt-32 pb-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-3xl md:text-5xl font-black text-white" style={{ fontFamily: "var(--font-orbitron)" }}>
              All Publications
            </h1>
            <Link href="/#publications" className="text-sm text-white/70 hover:text-white">
              Back to Landing
            </Link>
          </div>

          <div className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0d0d1a]">
            {loading && rows.length === 0 ? (
              <div className="p-4 text-sm text-white/60">Memuat publications...</div>
            ) : (
              rows.map((item) => (
                <article key={item.id} className="px-5 py-4 md:px-7 md:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/50">
                      {item.type} • {item.year}
                    </p>
                    <h3 className="text-base md:text-lg font-semibold mt-1 text-white">{item.title}</h3>
                  </div>
                  <Link href={item.href || "#"} className="text-sm text-[#8ea0ff] hover:text-[#b3beff] transition-colors">
                    Lihat Publikasi
                  </Link>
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
