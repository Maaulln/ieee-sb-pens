"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type ActivityItem = {
  id: string;
  title: string;
  type: string;
  date: string;
  description: string;
};

export default function ActivitiesPage() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/public/events");
        const data = (await res.json()) as { rows?: ActivityItem[] };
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
              All Activities
            </h1>
            <Link href="/#activity" className="text-sm text-white/70 hover:text-white">
              Back to Landing
            </Link>
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 overflow-hidden">
            {loading ? (
              <div className="p-4 text-sm text-white/60 bg-[#0d0d1a]">Memuat aktivitas...</div>
            ) : items.length === 0 ? (
              <div className="p-4 text-sm text-white/60 bg-[#0d0d1a]">Belum ada aktivitas.</div>
            ) : (
              items.map((item, i) => (
                <article key={item.id} className={`p-4 md:p-6 bg-[#0d0d1a] ${i < items.length - 1 ? "border-b border-white/10" : ""}`}>
                  <p className="text-xs text-white/50">{item.type} • {item.date}</p>
                  <h3 className="text-white font-semibold mt-1">{item.title}</h3>
                  <p className="text-sm text-white/60 mt-2">{item.description}</p>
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
