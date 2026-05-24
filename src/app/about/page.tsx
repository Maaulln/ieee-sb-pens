"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SectionTag from "@/components/SectionTag";

type PublicMember = {
  id: string;
  name: string;
  role: string;
  division: string;
  photoURL?: string;
};

const DIVISIONS = [
  { name: "Education and Research", img: "/images/division/Education and Research.png" },
  { name: "Human Capital", img: "/images/division/Human Capital.png" },
  { name: "Public Relations & Partnership", img: "/images/division/Public Relations & Partnership.png" },
  { name: "Creative Media & Information", img: "/images/division/Creative Media & Information.png" },
  { name: "Web Developer", img: "/images/division/Web Developer.png" },
];

const EXECUTIVE_ROLES = [
  "chairperson",
  "vice chairperson",
  "secretary",
  "treasurer",
  "ketua",
  "wakil ketua",
  "sekretaris",
  "bendahara",
];

const MISSIONS = [
  {
    title: "Introducing IEEE SB PENS To PENS Students",
    body: "Increase students' understanding of and interest in IEEE through engaging and beneficial programs that support their development.",
  },
  {
    title: "Building Networks With Other Universities",
    body: "Establish broader connections with IEEE SBs at other campuses, both in Surabaya and across Indonesia, to introduce IEEE SB PENS and learn from their experiences.",
  },
  {
    title: "Organizing Engaging And Academically Beneficial Activities",
    body: "Hold events such as seminars, workshops, and webinars that are relevant to students' knowledge development and help them enhance their technical and academic skills.",
  },
  {
    title: "Enhancing Member Engagement",
    body: "Make IEEE SB PENS members feel more involved and supported by offering opportunities to participate in meaningful activities and projects.",
  },
];

function MemberCard({ member }: { member: PublicMember }) {
  return (
    <figure className="flex flex-col gap-2">
      <div className="relative rounded-xl overflow-hidden border border-white/10 aspect-[3/4] w-full">
        <Image
          src={member.photoURL || "/IEEE SB PENS Campus.png"}
          alt={member.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
          className="object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>
      <figcaption>
        <p className="text-white/90 text-sm font-semibold leading-snug">{member.name}</p>
        <p className="text-white/50 text-xs mt-0.5">{member.role}</p>
      </figcaption>
    </figure>
  );
}

function ActiveDivisionBadge({ division, active, onClick }: { division: (typeof DIVISIONS)[number]; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center gap-3 rounded-xl overflow-hidden border-2 aspect-square transition-all ${
        active ? "border-[#3b3bff] bg-[#0d0d2a]" : "border-white/15 bg-[#0d0d1a] hover:border-white/30"
      }`}
    >
      {active && (
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ background: "radial-gradient(circle at center, #3b3bff 0%, transparent 70%)" }} />
      )}
      <div className={`relative w-8 h-8 md:w-10 md:h-10 transition-all ${active ? "brightness-0 invert" : "opacity-40"}`}>
        <Image src={division.img} alt={division.name} fill sizes="40px" className="object-contain" />
      </div>
      <p className={`text-center text-xs font-semibold px-2 leading-snug transition-colors ${active ? "text-white" : "text-white/40"}`}>
        {division.name}
      </p>
    </button>
  );
}

export default function AboutPage() {
  const [members, setMembers] = useState<PublicMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDivision, setActiveDivision] = useState<string>(DIVISIONS[0].name);

  useEffect(() => {
    fetch("/api/public/members")
      .then((r) => r.json())
      .then((d: { rows?: PublicMember[] }) => setMembers(d.rows || []))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  }, []);

  const counselors = members.filter((m) => m.role.toLowerCase().includes("pembina") || m.role.toLowerCase().includes("counselor"));
  const executives = members.filter((m) => EXECUTIVE_ROLES.includes(m.role.toLowerCase()));
  const divisionMembers = members.filter(
    (m) => !counselors.includes(m) && !executives.includes(m) && m.division,
  );
  const activeDivisionMembers = divisionMembers.filter((m) => m.division === activeDivision);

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
            ABOUT
          </h1>
        </div>
      </section>

      {/* ── WHO WE ARE ── */}
      <section className="py-14 md:py-24 bg-black">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <SectionTag label="Who We Are" />

          <h2
            className="mt-4 text-[clamp(28px,4vw,56px)] font-black text-white tracking-tight"
            style={{ fontFamily: "var(--font-orbitron)" }}
          >
            About IEEE SB PENS
          </h2>

          {/* Row: text card + logo card */}
          <div className="mt-8 md:mt-10 grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-4 md:gap-5">
            <article className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8 flex flex-col gap-4">
              <h3 className="text-white text-2xl md:text-[28px] font-bold tracking-tight">Who We Are</h3>
              <p className="text-white/55 text-sm md:text-base leading-relaxed">
                IEEE Student Branch PENS is the official student representation of the Institute of Electrical and Electronics Engineers (IEEE) at Politeknik Elektronika Negeri Surabaya (PENS). We serve as a platform for students to grow in the fields of technology, research, and innovation while building connections with the global IEEE community.
              </p>
            </article>
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8 flex items-center justify-center min-h-[180px]">
              <div className="relative w-[140px] h-[140px] md:w-[200px] md:h-[200px]">
                <Image src="/logo.png" alt="IEEE SB PENS Logo" fill sizes="200px" className="object-contain brightness-0 invert" />
              </div>
            </div>
          </div>

          {/* Vision card */}
          <article className="mt-4 md:mt-5 rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8 flex flex-col gap-4">
            <h3 className="text-white text-2xl md:text-[28px] font-bold tracking-tight">Our Vision</h3>
            <p className="text-white/55 text-sm md:text-base leading-relaxed">
              To become a leading IEEE Student Branch that empowers PENS students through technology education, research, and global professional networks — producing innovative engineers who contribute meaningfully to the advancement of electrical and electronics engineering.
            </p>
          </article>
        </div>
      </section>

      {/* ── OUR MISSION ── */}
      <section
        className="py-14 md:py-24 relative"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 90% 10%, rgba(41,78,221,0.18) 0%, transparent 70%), linear-gradient(180deg, #000 0%, #000 100%)",
        }}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <SectionTag label="Our Mission" />

          <h2
            className="mt-4 text-[clamp(28px,4vw,56px)] font-black text-white tracking-tight"
            style={{ fontFamily: "var(--font-orbitron)" }}
          >
            Our Mission
          </h2>

          <div className="mt-8 md:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            {MISSIONS.map((mission) => (
              <article
                key={mission.title}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8 flex flex-col gap-4 md:gap-6"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1 shrink-0">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="#3b3bff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <h3 className="text-white text-xl md:text-2xl font-bold leading-snug tracking-tight">
                    {mission.title}
                  </h3>
                </div>
                <p className="text-white/55 text-sm md:text-base leading-relaxed">{mission.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── OUR TEAM ── */}
      <section className="py-14 md:py-24 bg-black">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <SectionTag label="Our Team" />

          <h2
            className="mt-4 text-[clamp(28px,4vw,56px)] font-black text-white tracking-tight"
            style={{ fontFamily: "var(--font-orbitron)" }}
          >
            Our Team
          </h2>

          <div className="mt-8 md:mt-10 flex flex-col gap-5">

            {/* Counselors */}
            <article className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8 flex flex-col gap-4">
              <h3 className="text-white text-2xl md:text-[28px] font-bold tracking-tight">Counselor</h3>
              <p className="text-white/55 text-sm leading-relaxed">
                Pembina yang mengarahkan perkembangan organisasi, memastikan setiap program berjalan selaras dengan nilai akademik dan profesionalisme IEEE.
              </p>
              {loading ? (
                <p className="text-white/40 text-sm">Memuat...</p>
              ) : counselors.length === 0 ? (
                <p className="text-white/30 text-sm italic">Belum ada data counselor.</p>
              ) : (
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-5">
                  {counselors.map((m) => <MemberCard key={m.id} member={m} />)}
                </div>
              )}
            </article>

            {/* Executive Board */}
            <article className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8 flex flex-col gap-4">
              <h3 className="text-white text-2xl md:text-[28px] font-bold tracking-tight">Executive Board</h3>
              <p className="text-white/55 text-sm leading-relaxed">
                Tim inti organisasi yang terdiri dari Chairperson, Vice Chairperson, Secretary, dan Treasurer untuk mengelola strategi serta operasional IEEE SB PENS.
              </p>
              {loading ? (
                <p className="text-white/40 text-sm">Memuat...</p>
              ) : executives.length === 0 ? (
                <p className="text-white/30 text-sm italic">Belum ada data executive board.</p>
              ) : (
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-5">
                  {executives.map((m) => <MemberCard key={m.id} member={m} />)}
                </div>
              )}
            </article>

            {/* Divisions */}
            <article className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <h3 className="text-white text-2xl md:text-[28px] font-bold tracking-tight">Divisi</h3>
                <p className="text-white/55 text-sm leading-relaxed">
                  Divisi pelaksana program yang fokus pada pengembangan anggota, media komunikasi, kemitraan, kegiatan akademik, dan inovasi teknologi.
                </p>
              </div>

              {/* Division badge selector */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {DIVISIONS.map((div) => (
                  <ActiveDivisionBadge
                    key={div.name}
                    division={div}
                    active={activeDivision === div.name}
                    onClick={() => setActiveDivision(div.name)}
                  />
                ))}
              </div>

              {/* Division note */}
              <div className="rounded-xl border border-white/10 px-5 md:px-8 py-4 md:py-5">
                <p className="text-white/50 text-xs md:text-sm leading-relaxed text-center">
                  Every division contributes to IEEE SB PENS through focused programs, strategic initiatives, and cross-functional collaboration that support student growth and organizational impact.
                </p>
              </div>

              {/* Division members */}
              <div>
                <p className="text-white/55 text-sm font-bold mb-4">Members of {activeDivision}</p>
                {loading ? (
                  <p className="text-white/40 text-sm">Memuat...</p>
                ) : activeDivisionMembers.length === 0 ? (
                  <p className="text-white/30 text-sm italic">Belum ada anggota untuk divisi ini.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
                    {activeDivisionMembers.map((m) => (
                      <article key={m.id} className="rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden">
                        <div className="relative aspect-[5/6] w-full overflow-hidden">
                          <Image
                            src={m.photoURL || "/IEEE SB PENS Campus.png"}
                            alt={m.name}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                            className="object-cover object-top"
                          />
                        </div>
                        <div className="px-3 py-2.5">
                          <p className="text-white/95 text-sm font-bold leading-snug">{m.name}</p>
                          <p className="text-white/50 text-xs mt-0.5">{m.role || "Anggota"}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </article>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
