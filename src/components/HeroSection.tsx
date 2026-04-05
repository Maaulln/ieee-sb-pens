import { ArrowDown } from "lucide-react";

function CrystalPrism() {
  return (
    <div className="crystal-float-slow relative w-full h-full">
      <div className="crystal-spin-left w-full h-full">
        <div className="crystal-holo-slow absolute inset-0" style={{ clipPath: "polygon(50% 0%, 88% 22%, 100% 65%, 70% 100%, 18% 92%, 0% 48%, 18% 10%)", background: "linear-gradient(135deg, rgba(120,80,255,0.75) 0%, rgba(60,100,255,0.6) 35%, rgba(160,60,220,0.55) 65%, rgba(80,40,200,0.5) 100%)" }} />
        <div className="absolute inset-0" style={{ clipPath: "polygon(50% 0%, 88% 22%, 65% 55%, 18% 10%)", background: "linear-gradient(160deg, rgba(220,200,255,0.7) 0%, rgba(160,120,255,0.3) 60%, transparent 100%)" }} />
        <div className="absolute inset-0" style={{ clipPath: "polygon(88% 22%, 100% 65%, 70% 100%, 65% 55%)", background: "linear-gradient(200deg, rgba(80,60,200,0.5) 0%, rgba(40,20,150,0.6) 100%)" }} />
        <div className="crystal-holo absolute inset-0 opacity-40" style={{ clipPath: "polygon(50% 0%, 88% 22%, 100% 65%, 70% 100%, 18% 92%, 0% 48%, 18% 10%)", background: "conic-gradient(from 0deg at 40% 40%, #ff6bff, #6b6bff, #6bffff, #6bff6b, #ffff6b, #ff6b6b, #ff6bff)", mixBlendMode: "screen" }} />
        <div className="crystal-glow absolute inset-[10%] rounded-full" style={{ background: "radial-gradient(circle, rgba(160,100,255,0.4) 0%, transparent 70%)", filter: "blur(12px)" }} />
        <svg className="absolute inset-0 w-full h-full opacity-50" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline points="50,0 88,22 100,65 70,100 18,92 0,48 18,10 50,0" fill="none" stroke="rgba(200,180,255,0.6)" strokeWidth="0.5" />
          <line x1="50" y1="0" x2="65" y2="55" stroke="rgba(200,180,255,0.3)" strokeWidth="0.4" />
          <line x1="88" y1="22" x2="65" y2="55" stroke="rgba(200,180,255,0.3)" strokeWidth="0.4" />
          <line x1="100" y1="65" x2="65" y2="55" stroke="rgba(200,180,255,0.3)" strokeWidth="0.4" />
        </svg>
      </div>
    </div>
  );
}

function CrystalCube() {
  return (
    <div className="crystal-float-fast relative w-full h-full">
      <div className="crystal-spin-small w-full h-full">
        <div className="crystal-holo-offset absolute inset-0" style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)", background: "linear-gradient(135deg, rgba(100,130,255,0.8) 0%, rgba(80,200,255,0.6) 50%, rgba(60,80,255,0.7) 100%)" }} />
        <div className="absolute inset-0" style={{ clipPath: "polygon(50% 0%, 100% 25%, 75% 50%, 25% 50%, 0% 25%)", background: "linear-gradient(160deg, rgba(220,240,255,0.7) 0%, rgba(150,200,255,0.3) 100%)" }} />
        <div className="crystal-holo absolute inset-0 opacity-50" style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)", background: "conic-gradient(from 0deg at 50% 50%, #ff6bff, #6b6bff, #6bffff, #ff6bff)", mixBlendMode: "screen" }} />
        <svg className="absolute inset-0 w-full h-full opacity-60" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polygon points="50,0 100,25 100,75 50,100 0,75 0,25" fill="none" stroke="rgba(180,220,255,0.8)" strokeWidth="1" />
          <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(180,220,255,0.3)" strokeWidth="0.6" />
          <line x1="0" y1="25" x2="100" y2="75" stroke="rgba(180,220,255,0.3)" strokeWidth="0.6" />
          <line x1="100" y1="25" x2="0" y2="75" stroke="rgba(180,220,255,0.3)" strokeWidth="0.6" />
        </svg>
        <div className="crystal-glow absolute inset-[20%] rounded-full" style={{ background: "radial-gradient(circle, rgba(100,180,255,0.5) 0%, transparent 70%)", filter: "blur(6px)" }} />
      </div>
    </div>
  );
}

function CrystalDiamond() {
  return (
    <div className="crystal-float-medium relative w-full h-full">
      <div className="crystal-spin-right w-full h-full">
        <div className="crystal-holo absolute inset-0" style={{ clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)", background: "linear-gradient(135deg, rgba(80,80,255,0.5) 0%, rgba(150,80,255,0.4) 50%, rgba(60,40,200,0.45) 100%)" }} />
        <div className="absolute inset-0" style={{ clipPath: "polygon(50% 0%, 0% 50%, 50% 50%)", background: "linear-gradient(135deg, rgba(200,180,255,0.5) 0%, rgba(120,100,255,0.2) 100%)" }} />
        <div className="absolute inset-0" style={{ clipPath: "polygon(100% 50%, 50% 100%, 50% 50%)", background: "linear-gradient(315deg, rgba(40,20,150,0.5) 0%, rgba(80,60,200,0.3) 100%)" }} />
        <div className="crystal-holo-offset absolute inset-0 opacity-35" style={{ clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)", background: "conic-gradient(from 180deg at 50% 50%, #ff6bff, #6b6bff, #6bffff, #6bff6b, #ff6bff)", mixBlendMode: "screen" }} />
        <svg className="absolute inset-0 w-full h-full opacity-50" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polygon points="50,0 100,50 50,100 0,50" fill="none" stroke="rgba(180,160,255,0.7)" strokeWidth="0.6" />
          <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(180,160,255,0.3)" strokeWidth="0.4" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(180,160,255,0.3)" strokeWidth="0.4" />
        </svg>
        <div className="crystal-glow absolute inset-[15%] rounded-full" style={{ background: "radial-gradient(circle, rgba(120,80,255,0.4) 0%, transparent 70%)", filter: "blur(10px)" }} />
      </div>
    </div>
  );
}

export default function HeroSection() {
  return (
    <main className="relative w-full h-screen min-h-[600px] md:min-h-[900px] flex flex-col overflow-hidden bg-[#08080f]">
      {/* Background gradients */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 70% at 60% 50%, #2a2aff22 0%, #6b21a822 30%, transparent 70%)" }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 60% at 55% 50%, #3b3bff18 0%, transparent 60%)" }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 100% 55% at 50% 60%, #1e1eff30 0%, #3b3bff20 20%, #6b21a815 50%, transparent 75%)" }} />
      </div>

      {/* Noise */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "300px 300px" }} />

      {/* Crystals — hidden on small mobile, scaled on md+ */}
      <div className="absolute -left-12 sm:-left-16 md:-left-20 top-[26%] w-40 h-40 sm:w-56 sm:h-56 md:w-72 md:h-72 opacity-75 pointer-events-none">
        <CrystalPrism />
      </div>
      <div className="absolute right-20 sm:right-32 md:right-44 top-24 md:top-32 w-14 h-14 sm:w-20 sm:h-20 md:w-[100px] md:h-[100px] opacity-70 pointer-events-none">
        <CrystalCube />
      </div>
      <div className="absolute -right-16 sm:-right-20 md:-right-24 bottom-6 md:bottom-8 w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80 opacity-55 pointer-events-none">
        <CrystalDiamond />
      </div>

      {/* Main content */}
      <div className="relative flex-1 flex flex-col justify-between pt-16 md:pt-[88px]">
        {/* Title */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-10 pt-6">
          <h1
            className="text-[clamp(52px,12vw,160px)] font-black text-white leading-[0.9] text-center tracking-tight uppercase"
            style={{ fontFamily: "var(--font-orbitron)" }}
          >
            IEEE SB
            <br />
            PENS
          </h1>
          <div className="mt-8 md:mt-14 text-center px-4">
            <p className="text-white/70 text-sm sm:text-base font-medium">
              The official student branch of IEEE at{" "}
              <span className="text-white font-semibold">
                Politeknik Elektronika Negeri Surabaya
              </span>
            </p>
          </div>
        </div>

        {/* Bottom info bar */}
        <div className="relative px-4 sm:px-6 lg:px-10 pb-6 md:pb-8">
          {/* Mobile: stacked */}
          <div className="flex md:hidden items-center justify-between">
            <p className="text-white/70 text-xs font-medium">PENS — Surabaya</p>
            <a
              href="#about"
              className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm border border-white/20 flex items-center justify-center hover:bg-white/30 transition-all"
            >
              <ArrowDown size={16} className="text-white" />
            </a>
          </div>

          {/* Desktop: full bar */}
          <div className="hidden md:flex items-center gap-0">
            <p className="text-white/90 text-sm font-medium w-[410px] shrink-0">
              Politeknik Elektronika Negeri Surabaya
            </p>
            <div className="flex-1 h-[1.5px] bg-white/30" />
            <p className="text-white/90 text-sm font-medium px-8 shrink-0">Surabaya</p>
            <div className="flex-1 h-[1.5px] bg-white/30" />
            <a
              href="#about"
              className="ml-8 w-[65px] h-[65px] rounded-full bg-white/20 backdrop-blur-sm border border-white/20 flex items-center justify-center hover:bg-white/30 transition-all shrink-0"
            >
              <ArrowDown size={20} className="text-white" />
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
