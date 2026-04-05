"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SectionTag from "./SectionTag";
import { landingPublications } from "@/lib/landingPublications";

type PublicationItem = {
  id: string;
  title: string;
  type: string;
  year: string;
  href: string;
  published?: boolean;
};

export default function PublicationsSection() {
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

  const previewItems =
    items.length > 0
      ? items.slice(0, 3)
      : landingPublications.slice(0, 3).map((item, index) => ({ ...item, id: `fallback-${index + 1}`, published: true }));

  return (
    <section id="publications" className="py-14 md:py-24 bg-[#08080f]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <SectionTag label="Publications" />

        <h2
          className="mt-8 md:mt-10 text-[clamp(28px,5vw,64px)] font-black leading-[1.05] max-w-[900px]"
          style={{ fontFamily: "var(--font-orbitron)" }}
        >
          Knowledge Outputs from Our Branch
        </h2>
        <div className="mt-6 flex justify-end">
          <Link
            href="/publications"
            className="flex items-center gap-2 border border-white/20 rounded-full px-5 py-3 text-sm text-white hover:bg-white/10 transition-all group"
          >
            <span>View All</span>
            <span className="w-7 h-7 rounded-full bg-[#3b3bff] flex items-center justify-center group-hover:bg-[#5c5cff] transition-colors">
              <ArrowUpRight size={14} className="text-white" />
            </span>
          </Link>
        </div>

        <div className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0d0d1a]">
          {previewItems.map((item) => (
            <article key={item.id} className="px-5 py-4 md:px-7 md:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-white/50">
                  {item.type} • {item.year}
                </p>
                <h3 className="text-base md:text-lg font-semibold mt-1">{item.title}</h3>
              </div>
              <Link href={item.href} className="text-sm text-[#8ea0ff] hover:text-[#b3beff] transition-colors">
                Lihat Publikasi
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
