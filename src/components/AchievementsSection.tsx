"use client";

import { useEffect, useState } from "react";
import SectionTag from "./SectionTag";

const fallbackAchievements = [
  {
    title: "National Embedded System Challenge",
    year: "2025",
    note: "Tim IEEE SB PENS meraih Top 5 tingkat nasional.",
  },
  {
    title: "Community Impact Award",
    year: "2024",
    note: "Program mentoring siswa SMA mendapat penghargaan regional IEEE.",
  },
  {
    title: "Best Student Branch Initiative",
    year: "2023",
    note: "Inisiatif riset kolaboratif lintas divisi diakui di tingkat section.",
  },
];

export default function AchievementsSection() {
  const [achievements, setAchievements] = useState<{ id: string; title: string; year: string; note: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/public/achievements");
        const data = (await res.json()) as { rows?: { id: string; title: string; year: string; note: string }[] };
        if (res.ok && data.rows && data.rows.length > 0) {
          setAchievements(data.rows);
        } else {
          setAchievements([]);
        }
      } catch {
        setAchievements([]);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  const displayed = achievements.length > 0 ? achievements : fallbackAchievements.map((item) => ({ ...item, id: item.title }));

  return (
    <section id="achievements" className="py-14 md:py-24 bg-[#08080f]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <SectionTag label="Achievements" />
        <div className="mt-8 md:mt-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <h2 className="text-[clamp(28px,5vw,64px)] font-black leading-[1.05]" style={{ fontFamily: "var(--font-orbitron)" }}>
            Milestones That Define Our Growth
          </h2>
          <p className="text-white/60 max-w-xl text-sm md:text-base">
            Ringkasan pencapaian yang menunjukkan dampak IEEE SB PENS di bidang riset, pengabdian, dan pengembangan talenta.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {(loading ? fallbackAchievements : displayed).map((item) => (
            <article key={item.title} className="rounded-2xl border border-white/10 bg-[#0d0d1a] p-5">
              <span className="text-[#8ea0ff] text-xs font-semibold tracking-wider uppercase">{item.year}</span>
              <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-white/60 leading-relaxed">{item.note}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
