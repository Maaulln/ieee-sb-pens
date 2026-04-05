"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { parseEventDate, type EventItem } from "@/lib/dashboard";
import SectionTag from "./SectionTag";

export default function RecentActivitySection() {
  const [activities, setActivities] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/public/events");
        const data = (await res.json()) as { rows?: EventItem[] };
        const mapped = (data.rows || [])
          .sort((a, b) => parseEventDate(b.date) - parseEventDate(a.date))
          .slice(0, 4);
        setActivities(mapped);
      } catch {
        setActivities([]);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);

  return (
    <section id="activity" className="py-14 md:py-24 bg-[#08080f]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <SectionTag label="Recent Activity" />

        <h2
          className="mt-8 md:mt-10 text-[clamp(28px,5vw,72px)] font-black text-white leading-[1.05] max-w-[820px]"
          style={{ fontFamily: "var(--font-orbitron)" }}
        >
          Highlights from Our Latest Activities
        </h2>
        <div className="mt-6 flex justify-end">
          <Link
            href="/activities"
            className="flex items-center gap-2 border border-white/20 rounded-full px-5 py-3 text-sm text-white hover:bg-white/10 transition-all group"
          >
            <span>View All</span>
            <span className="w-7 h-7 rounded-full bg-[#3b3bff] flex items-center justify-center group-hover:bg-[#5c5cff] transition-colors">
              <ArrowUpRight size={14} className="text-white" />
            </span>
          </Link>
        </div>

        <div className="mt-8 md:mt-12 flex flex-col rounded-xl md:rounded-2xl overflow-hidden border border-white/10">
          {loading ? (
            <div className="px-4 sm:px-8 py-6 bg-[#0d0d1a] text-white/60 text-sm">Memuat aktivitas terbaru...</div>
          ) : activities.length === 0 ? (
            <div className="px-4 sm:px-8 py-6 bg-[#0d0d1a] text-white/60 text-sm">
              Belum ada event yang dipublish.
            </div>
          ) : (
            activities.map((activity, i) => (
              <article
                key={activity.id}
                className={`flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-6 px-4 sm:px-8 py-5 md:py-7 bg-[#0d0d1a] hover:bg-[#111128] transition-colors ${
                  i < activities.length - 1 ? "border-b border-white/10" : ""
                }`}
              >
                <div className="sm:w-16 sm:shrink-0 sm:pt-1">
                  <span
                    className="text-white/20 text-xl md:text-2xl font-black"
                    style={{ fontFamily: "var(--font-orbitron)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2 md:mb-3">
                    <span className="px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider border border-white/20 text-white/60 uppercase">
                      {activity.type}
                    </span>
                    <span className="text-white/40 text-xs md:text-sm">{activity.date}</span>
                  </div>

                  <h3 className="text-white text-base md:text-xl font-bold mb-1 md:mb-2">{activity.title}</h3>

                  <p className="text-white/50 text-xs md:text-sm leading-relaxed">{activity.description}</p>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
