"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SectionTag from "./SectionTag";

const fallbackNewsItems = [
  {
    id: "fallback-1",
    badge: "PROGRAM",
    date: "12 May 2026",
    title: "IEEE SB PENS Launches Embedded Systems Bootcamp 2026",
    description: "Program intensif untuk memperkuat skill embedded system anggota baru.",
    image: "",
  },
  {
    id: "fallback-2",
    badge: "RESEARCH",
    date: "22 May 2026",
    title: "Research Collaboration Session with Industry Mentors",
    description: "Kolaborasi riset dengan mentor industri untuk topik IoT dan AI.",
    image: "",
  },
  {
    id: "fallback-3",
    badge: "EVENT",
    date: "4 June 2026",
    title: "Public Tech Talk: Building Ethical AI for Society",
    description: "Sesi terbuka membahas implementasi AI yang etis di dunia nyata.",
    image: "",
  },
];

export default function NewsSection() {
  const [newsItems, setNewsItems] = useState<
    { id: string; badge: string; date: string; title: string; description?: string; image?: string; images?: string[] }[]
  >([]);
  const [slideById, setSlideById] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/public/news");
        const data = (await res.json()) as {
          rows?: { id: string; badge: string; date: string; title: string; description?: string; image?: string; images?: string[] }[];
        };
        if (res.ok && data.rows && data.rows.length > 0) {
          const mapped = data.rows.map((item) => ({
            id: item.id,
            badge: item.badge,
            date: new Date(item.date).toLocaleDateString("id-ID"),
            title: item.title,
            description: item.description,
            image: item.image,
            images: item.images?.length ? item.images : item.image ? [item.image] : [],
          }));
          setNewsItems(mapped);
          setSlideById(Object.fromEntries(mapped.map((item) => [item.id, 0])));
        } else {
          setNewsItems([]);
          setSlideById({});
        }
      } catch {
        setNewsItems([]);
        setSlideById({});
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  const displayedItems = newsItems.length > 0 ? newsItems : fallbackNewsItems;
  const previewItems = (loading ? fallbackNewsItems : displayedItems).slice(0, 3);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideById((prev) => {
        const next = { ...prev };
        (loading ? fallbackNewsItems : displayedItems).forEach((item) => {
          const images =
            "images" in item && Array.isArray(item.images) && item.images.length > 0
              ? item.images
              : "image" in item && item.image
                ? [item.image]
                : ["/IEEE SB PENS Campus.png"];
          if (images.length > 1) {
            const current = next[item.id] || 0;
            next[item.id] = (current + 1) % images.length;
          } else {
            next[item.id] = 0;
          }
        });
        return next;
      });
    }, 5000);

    return () => window.clearInterval(timer);
  }, [displayedItems, loading]);

  return (
    <section
      id="news"
      className="py-14 md:py-24"
      style={{ background: "linear-gradient(180deg, #08080f 0%, #080d1a 50%, #08080f 100%)" }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <SectionTag label="Upcoming News" />

        {/* Header row — stacks on mobile */}
        <div className="mt-8 md:mt-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 sm:gap-4">
          <h2
            className="text-[clamp(28px,5vw,72px)] font-black text-white leading-[1.05] max-w-[820px]"
            style={{ fontFamily: "var(--font-orbitron)" }}
          >
            Latest Updates from IEEE SB PENS
          </h2>

          <Link
            href="/news"
            className="self-start sm:self-auto flex items-center gap-2 border border-white/20 rounded-full px-5 py-3 text-sm text-white hover:bg-white/10 transition-all shrink-0 group"
          >
            <span>View All</span>
            <span className="w-7 h-7 rounded-full bg-[#3b3bff] flex items-center justify-center group-hover:bg-[#5c5cff] transition-colors">
              <ArrowUpRight size={14} className="text-white" />
            </span>
          </Link>
        </div>

        {/* Cards — 1 col mobile, 2 col sm, 3 col lg */}
        <div className="mt-8 md:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {previewItems.map((item) => {
            const images =
              "images" in item && Array.isArray(item.images) && item.images.length > 0
                ? item.images
                : "image" in item && item.image
                  ? [item.image]
                  : ["/IEEE SB PENS Campus.png"];
            const activeSlide = Math.min(slideById[item.id] || 0, images.length - 1);

            return (
            <article
              key={item.id}
              className="rounded-xl md:rounded-2xl overflow-hidden border border-white/10 bg-[#0d0d1a] hover:border-white/20 transition-all group cursor-pointer"
            >
              {/* Image */}
              <div className="relative h-[200px] sm:h-[230px] md:h-[273px] overflow-hidden">
                <Image
                  src={images[activeSlide] || "/IEEE SB PENS Campus.png"}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-semibold text-white/90 tracking-wider bg-black/40 border border-white/20 backdrop-blur-sm">
                  {item.badge}
                </span>
                {images.length > 1 && (
                  <>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                      {images.map((_, index) => (
                        <button
                          key={`${item.id}-dot-${index}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSlideById((prev) => ({ ...prev, [item.id]: index }));
                          }}
                          className={`h-1.5 rounded-full transition-all ${
                            index === activeSlide ? "w-4 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80"
                          }`}
                          aria-label={`Pindah ke slide ${index + 1}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Content */}
              <div className="p-4 md:p-5">
                <p className="text-white/40 text-[13px] mb-2">{item.date}</p>
                <h3 className="text-white text-base md:text-[17px] font-bold leading-snug">
                  {item.title}
                </h3>
                {item.description && <p className="text-white/55 text-sm mt-2 line-clamp-2">{item.description}</p>}
              </div>
            </article>
          )})}
        </div>
      </div>
    </section>
  );
}
