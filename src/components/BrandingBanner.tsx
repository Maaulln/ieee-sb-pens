import Image from "next/image";

export default function BrandingBanner() {
  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-[#08080f]">
      <div className="relative py-14 md:py-18 flex flex-col items-center justify-center min-h-[260px] md:min-h-[320px]">
        <Image src="/bg-member.png" alt="" fill sizes="100vw" className="object-cover" aria-hidden="true" />
        <div className="absolute inset-0 bg-[#08080f]/60" />
        <div className="relative mb-5 md:mb-7">
          <Image
            src="/logo.png"
            alt="IEEE SB PENS Logo"
            width={56}
            height={56}
            className="object-contain w-10 h-10 md:w-[56px] md:h-[56px] brightness-0 invert"
          />
        </div>
        <h2
          className="relative text-center text-white font-black leading-none tracking-tight"
          style={{ fontFamily: "var(--font-orbitron)", fontSize: "clamp(40px, 10vw, 120px)" }}
        >
          IEEE SB
          <br />
          PENS
        </h2>
      </div>
    </section>
  );
}
