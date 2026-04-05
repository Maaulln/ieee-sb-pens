"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Menu, X } from "lucide-react";

const navItems = [
  { label: "About",        href: "/#about" },
  { label: "News",         href: "/#news" },
  { label: "Achievements", href: "/#achievements" },
  { label: "Publications", href: "/#publications" },
  { label: "Membership",   href: "https://www.ieee.org/membership/join", external: true },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 md:h-[88px] flex items-center">
        <div className="absolute inset-0 bg-[#08080f]/85 backdrop-blur-sm border-b border-white/5" />

        <div className="relative w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/logo.png"
              alt="IEEE SB PENS Logo"
              width={40}
              height={40}
              className="object-contain brightness-0 invert w-9 h-9 md:w-[48px] md:h-[48px]"
              priority
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="px-5 py-2.5 rounded-full text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              className="ml-2 flex items-center gap-1.5 bg-white text-black rounded-full pl-5 pr-2 py-2 text-sm font-semibold hover:bg-white/90 transition-all duration-200 group"
            >
              <span>Login</span>
              <span className="w-7 h-7 rounded-full bg-[#3b3bff] flex items-center justify-center group-hover:bg-[#5c5cff] transition-colors">
                <ArrowUpRight size={14} className="text-white" />
              </span>
            </Link>
          </div>

          {/* Mobile: login + hamburger */}
          <div className="flex md:hidden items-center gap-3">
            <Link
              href="/login"
              className="flex items-center gap-1 bg-white text-black rounded-full pl-4 pr-1.5 py-1.5 text-xs font-semibold"
            >
              <span>Login</span>
              <span className="w-5 h-5 rounded-full bg-[#3b3bff] flex items-center justify-center">
                <ArrowUpRight size={11} className="text-white" />
              </span>
            </Link>
            <button
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              className="w-9 h-9 flex items-center justify-center text-white/80 hover:text-white"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 flex flex-col pt-16 bg-[#08080f]/95 backdrop-blur-md md:hidden">
          <nav className="flex flex-col px-6 py-8 gap-2">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                onClick={() => setOpen(false)}
                className="px-5 py-4 rounded-xl text-lg font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-all border border-white/10"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
