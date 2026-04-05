"use client";

import Image from "next/image";
import { useState } from "react";
import SectionTag from "./SectionTag";

const divisions = [
  { name: "Education and Research",       img: "/images/division/Education and Research.png" },
  { name: "Human Capital",                img: "/images/division/Human Capital.png" },
  { name: "Public Relations & Partnership", img: "/images/division/Public Relations & Partnership.png" },
  { name: "Creative Media & Information", img: "/images/division/Creative Media & Information.png" },
  { name: "Web Developer",               img: "/images/division/Web Developer.png" },
];

const tickerText = "Research . Technology . Innovation . Humanity . ";

export default function DivisionsSection() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <section id="divisions" className="py-14 md:py-24 bg-[#08080f]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <SectionTag label="Divisions" />

        <h2
          className="mt-8 md:mt-10 text-[clamp(28px,5vw,72px)] font-black text-white leading-[1.05]"
          style={{ fontFamily: "var(--font-orbitron)" }}
        >
          Our Divisions
        </h2>

        {/* Cards — 2 col on mobile, 3 on sm, 5 on md+ */}
        <div className="mt-8 md:mt-12 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
          {divisions.map((division) => {
            const isActive = active === division.name;
            return (
              <article
                key={division.name}
                onClick={() => setActive(isActive ? null : division.name)}
                className={`relative rounded-xl md:rounded-2xl aspect-square flex flex-col items-center justify-center gap-3 md:gap-4 cursor-pointer transition-all group overflow-hidden ${
                  isActive
                    ? "border-2 border-[#3b3bff] bg-[#0d0d2a]"
                    : "border border-white/15 bg-[#0d0d1a] hover:border-white/30"
                }`}
              >
                {isActive && (
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{ background: "radial-gradient(circle at center, #3b3bff 0%, transparent 70%)" }}
                  />
                )}

                {/* Logo image */}
                <div className={`relative z-10 w-9 h-9 md:w-11 md:h-11 transition-all ${isActive ? "brightness-0 invert" : "opacity-40 group-hover:opacity-70"}`}>
                  <Image
                    src={division.img}
                    alt={division.name}
                    fill
                    sizes="44px"
                    className="object-contain"
                  />
                </div>

                <p
                  className={`relative z-10 text-center text-xs sm:text-sm font-semibold px-2 md:px-4 leading-snug transition-colors ${
                    isActive ? "text-white" : "text-white/40 group-hover:text-white/70"
                  }`}
                >
                  {division.name}
                </p>
              </article>
            );
          })}
        </div>

        {/* Note */}
        <div className="mt-6 md:mt-8 rounded-xl border border-white/15 bg-[#0d0d1a] px-5 md:px-8 py-4 md:py-6">
          <p className="text-white/50 text-xs md:text-sm leading-relaxed text-center">
            Every division contributes to IEEE SB PENS through focused programs, strategic
            initiatives, and cross-functional collaboration that support student growth and
            organizational impact.
          </p>
        </div>
      </div>

      {/* Ticker */}
      <div className="mt-12 md:mt-16 overflow-hidden">
        <div className="ticker-animate flex whitespace-nowrap">
          {[...Array(4)].map((_, i) => (
            <span
              key={i}
              className="text-[clamp(36px,7vw,96px)] font-black text-white shrink-0 px-3 md:px-4"
              style={{ fontFamily: "var(--font-orbitron)" }}
            >
              {tickerText}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
