"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type NewsItem = {
  id: string;
  badge: string;
  date: string;
  title: string;
  description?: string;
  images?: string[];
  image?: string;
};

export default function NewsListPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/public/news");
        const data = (await res.json()) as { rows?: NewsItem[] };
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
              All News
            </h1>
            <Link href="/#news" className="text-sm text-white/70 hover:text-white">
              Back to Landing
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {loading ? (
              <p className="text-white/60 text-sm">Memuat news...</p>
            ) : items.length === 0 ? (
              <p className="text-white/60 text-sm">Belum ada news.</p>
            ) : (
              items.map((item) => (
                <article key={item.id} className="rounded-2xl overflow-hidden border border-white/10 bg-[#0d0d1a]">
                  <div className="relative h-[220px] overflow-hidden">
                    <Image
                      src={item.images?.[0] || item.image || "/IEEE SB PENS Campus.png"}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-white/50">{item.badge} • {new Date(item.date).toLocaleDateString("id-ID")}</p>
                    <h3 className="text-white font-semibold mt-1">{item.title}</h3>
                    {item.description && <p className="text-sm text-white/60 mt-2">{item.description}</p>}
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
