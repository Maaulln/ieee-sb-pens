"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SectionTag from "@/components/SectionTag";

type NewsItem = {
  id: string;
  badge: string;
  date: string;
  title: string;
  description?: string;
  images?: string[];
  image?: string;
};

type EventItem = {
  id: string;
  title: string;
  type: string;
  date: string;
  description?: string;
};

export default function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [slideById, setSlideById] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch("/api/public/news")
      .then((r) => r.json())
      .then((d: { rows?: NewsItem[] }) => {
        const rows = d.rows || [];
        setNews(rows);
        setSlideById(Object.fromEntries(rows.map((n) => [n.id, 0])));
      })
      .catch(() => setNews([]))
      .finally(() => setLoadingNews(false));

    fetch("/api/public/events")
      .then((r) => r.json())
      .then((d: { rows?: EventItem[] }) => setEvents((d.rows || []).slice(0, 6)))
      .catch(() => setEvents([]))
      .finally(() => setLoadingEvents(false));
  }, []);

  // Auto-cycle slides
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideById((prev) => {
        const next = { ...prev };
        news.forEach((item) => {
          const imgs = item.images?.length ? item.images : item.image ? [item.image] : [];
          if (imgs.length > 1) next[item.id] = ((prev[item.id] ?? 0) + 1) % imgs.length;
        });
        return next;
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [news]);

  function getImages(item: NewsItem) {
    return item.images?.length ? item.images : item.image ? [item.image] : ["/IEEE SB PENS Campus.png"];
  }

  function formatDate(dateStr: string) {
    try {
      return new Date(dateStr).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    } catch {
      return dateStr;
    }
  }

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
            style={{ fontFamily: "var(--font-orbitron)", fontSize: "clamp(72px, 14vw, 180px)" }}
          >
            NEWS
          </h1>
        </div>
      </section>

      {/* ── LATEST NEWS ── */}
      <section className="py-14 md:py-24 bg-black">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <SectionTag label="Latest News" />
          <h2
            className="mt-4 text-[clamp(24px,4vw,56px)] font-black text-white tracking-tight"
            style={{ fontFamily: "var(--font-orbitron)" }}
          >
            Updates from IEEE SB PENS
          </h2>

          <div className="mt-8 md:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {loadingNews ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-[20px] border border-white/10 bg-white/[0.02] overflow-hidden animate-pulse">
                  <div className="h-[200px] sm:h-[240px] md:h-[274px] bg-white/5" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 w-20 bg-white/10 rounded" />
                    <div className="h-5 w-4/5 bg-white/10 rounded" />
                  </div>
                </div>
              ))
            ) : news.length === 0 ? (
              <p className="text-white/40 text-sm col-span-3">Belum ada berita yang dipublikasikan.</p>
            ) : (
              news.map((item) => {
                const imgs = getImages(item);
                const activeSlide = Math.min(slideById[item.id] ?? 0, imgs.length - 1);
                return (
                  <article
                    key={item.id}
                    className="rounded-[20px] border border-white/10 bg-white/[0.02] overflow-hidden flex flex-col group hover:border-white/20 transition-all"
                  >
                    {/* Image */}
                    <div className="relative overflow-hidden shrink-0 h-[200px] sm:h-[240px] md:h-[274px]">
                      <Image
                        src={imgs[activeSlide] || "/IEEE SB PENS Campus.png"}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                      {/* Badge */}
                      <span className="absolute top-3 left-3 px-3 py-[7px] rounded-full text-xs text-white bg-black/55 border border-white/25 backdrop-blur-sm leading-none">
                        {item.badge}
                      </span>
                      {/* Slide dots */}
                      {imgs.length > 1 && (
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                          {imgs.map((_, idx) => (
                            <button
                              key={`${item.id}-dot-${idx}`}
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setSlideById((p) => ({ ...p, [item.id]: idx })); }}
                              className={`h-1.5 rounded-full transition-all ${idx === activeSlide ? "w-4 bg-white" : "w-1.5 bg-white/50"}`}
                              aria-label={`Slide ${idx + 1}`}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Copy */}
                    <div className="p-4 flex flex-col gap-2">
                      <p className="text-white/60 text-sm leading-5">{formatDate(item.date)}</p>
                      <h3 className="text-white font-bold text-lg md:text-[22px] leading-snug tracking-tight">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-white/55 text-sm leading-relaxed line-clamp-2">{item.description}</p>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* ── RECENT ACTIVITIES ── */}
      <section
        className="py-14 md:py-24 border-t border-white/[0.08] relative"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 90% 10%, rgba(41,78,221,0.18) 0%, transparent 70%), #000",
        }}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <SectionTag label="Recent Activities" />
          <h2
            className="mt-4 text-[clamp(24px,4vw,56px)] font-black text-white tracking-tight"
            style={{ fontFamily: "var(--font-orbitron)" }}
          >
            What We Have Done Recently
          </h2>

          <div className="mt-8 md:mt-10 flex flex-col gap-3 md:gap-4">
            {loadingEvents ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 animate-pulse h-[120px]" />
              ))
            ) : events.length === 0 ? (
              <p className="text-white/40 text-sm">Belum ada kegiatan yang dipublikasikan.</p>
            ) : (
              events.map((ev, idx) => (
                <article
                  key={ev.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 md:p-5 grid grid-cols-[48px_1fr] gap-3 md:gap-4 hover:border-white/20 transition-all"
                >
                  {/* Number */}
                  <span className="text-white/30 font-bold text-xl md:text-2xl leading-tight pt-0.5 tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  {/* Content */}
                  <div className="flex flex-col gap-1.5">
                    <p className="text-white/55 text-[13px] leading-5">
                      {formatDate(ev.date)}
                      {ev.type && <> &bull; {ev.type}</>}
                    </p>
                    <h3 className="text-white font-bold text-lg md:text-2xl leading-snug tracking-tight">
                      {ev.title}
                    </h3>
                    {ev.description && (
                      <p className="text-white/62 text-sm md:text-base leading-relaxed line-clamp-2">
                        {ev.description}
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
