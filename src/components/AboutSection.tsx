"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import SectionTag from "./SectionTag";

type PairItem = {
  alt: string;
  text: string;
  image?: string;
  position?: string;
};

const fallbackPairs: PairItem[] = [
  {
    position: "30% center",
    alt: "IEEE SB PENS student activity",
    text: "IEEE Student Branch PENS is the official representation of the Institute of Electrical and Electronics Engineers (IEEE) at Politeknik Elektronika Negeri Surabaya.",
    image: "",
  },
  {
    position: "50% center",
    alt: "IEEE SB PENS workshop session",
    text: "The organization serves as a platform for students to develop technical expertise, research capabilities, leadership skills, and innovation culture while connecting with the global IEEE network.",
    image: "",
  },
  {
    position: "70% center",
    alt: "IEEE SB PENS collaborative project",
    text: "Through workshops, research collaboration, competitions, and professional activities, IEEE SB PENS empowers members to grow as future engineers, researchers, and technology innovators.",
    image: "",
  },
];

export default function AboutSection() {
  const [label, setLabel] = useState("IEEE SB PENS Overview");
  const [title, setTitle] = useState("Building Future Engineers with IEEE SB PENS");
  const [pairs, setPairs] = useState<PairItem[]>(fallbackPairs);
  const [bannerImages, setBannerImages] = useState<string[]>([]);
  const [bannerAlt, setBannerAlt] = useState("IEEE SB PENS Campus — Politeknik Elektronika Negeri Surabaya");
  const [activeBanner, setActiveBanner] = useState(0);

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch("/api/public/overview");
        const data = (await res.json()) as {
          data?: {
            label?: string;
            title?: string;
            pairs?: PairItem[];
            bannerImages?: string[];
            bannerImage?: string;
            bannerAlt?: string;
          } | null;
        };
        const payload = data.data;
        if (!payload) return;
        if (payload.label) setLabel(payload.label);
        if (payload.title) setTitle(payload.title);
        if (payload.pairs && payload.pairs.length >= 3) setPairs(payload.pairs.slice(0, 3));
        if (Array.isArray(payload.bannerImages) && payload.bannerImages.length > 0) {
          setBannerImages(payload.bannerImages.filter(Boolean).slice(0, 3));
        } else if (payload.bannerImage) {
          setBannerImages([payload.bannerImage]);
        }
        if (payload.bannerAlt) setBannerAlt(payload.bannerAlt);
      } catch {
        // keep fallback
      }
    };
    run();
  }, []);

  const safePairs = useMemo(() => {
    if (pairs.length >= 3) return pairs.slice(0, 3);
    return fallbackPairs;
  }, [pairs]);
  const safeBanners = useMemo(() => (bannerImages.length > 0 ? bannerImages : ["/IEEE SB PENS Campus.png"]), [bannerImages]);

  useEffect(() => {
    if (safeBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveBanner((prev) => (prev + 1) % safeBanners.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [safeBanners]);

  return (
    <section id="about" className="bg-[#08080f] py-14 md:py-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <SectionTag label={label} />

        <h2
          className="mt-10 md:mt-16 text-[clamp(28px,5vw,72px)] font-black text-white leading-[1.05] max-w-[820px]"
          style={{ fontFamily: "var(--font-orbitron)" }}
        >
          {title}
        </h2>

        <div className="mt-10 flex flex-col gap-4 md:hidden">
          {safePairs.map((pair) => (
            <div key={pair.alt} className="flex items-center gap-3">
              <div className="relative w-[120px] sm:w-[160px] h-[90px] sm:h-[110px] shrink-0 rounded-lg overflow-hidden">
                <Image
                  src={pair.image || "/IEEE SB PENS Campus.png"}
                  alt={pair.alt}
                  fill
                  sizes="160px"
                  className="object-cover"
                  style={{ objectPosition: pair.position || "center center" }}
                />
                <div className="absolute inset-0 bg-[#3b3bff]/10" />
              </div>
              <p className="text-[13px] text-white/60 leading-relaxed">{pair.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 hidden md:grid grid-cols-2 gap-12 lg:gap-16 items-start">
          <div className="grid grid-cols-3 gap-3 h-[236px]">
            {safePairs.map((pair) => (
              <div key={pair.alt} className="relative rounded-xl overflow-hidden">
                <Image
                  src={pair.image || "/IEEE SB PENS Campus.png"}
                  alt={pair.alt}
                  fill
                  sizes="(max-width: 1440px) 20vw, 288px"
                  className="object-cover"
                  style={{ objectPosition: pair.position || "center center" }}
                />
                <div className="absolute inset-0 bg-[#3b3bff]/10" />
              </div>
            ))}
          </div>

          <div className="space-y-6 text-[15px] text-white/60 leading-relaxed">
            {safePairs.map((pair) => (
              <p key={pair.alt}>{pair.text}</p>
            ))}
          </div>
        </div>

        <div className="mt-10 md:mt-16 w-full h-[220px] sm:h-[320px] md:h-[500px] rounded-xl md:rounded-2xl overflow-hidden relative">
          <Image
            src={safeBanners[activeBanner] || "/IEEE SB PENS Campus.png"}
            alt={bannerAlt}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08080f]/40 to-transparent" />
          {safeBanners.length > 1 && (
            <>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                {safeBanners.map((_, index) => (
                  <button
                    key={`overview-banner-dot-${index}`}
                    type="button"
                    onClick={() => setActiveBanner(index)}
                    className={`h-1.5 rounded-full transition-all ${
                      index === activeBanner ? "w-5 bg-white" : "w-2 bg-white/55 hover:bg-white/80"
                    }`}
                    aria-label={`Pilih slide banner ${index + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
