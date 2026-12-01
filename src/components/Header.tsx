"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Settings, X } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { visibleHeaderLinks, type PortfolioNavLink } from "@/lib/portfolio-navigation";
import { subscribeSetting } from "@/lib/content-store";

export default function Header() {
  const [links, setLinks] = useState(() => visibleHeaderLinks());
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const mobileNav = useRef<HTMLElement>(null);
  const { isAdmin } = useAuth();
  const pathname = usePathname();

  useEffect(() => subscribeSetting<PortfolioNavLink[]>("nav_links", value => setLinks(visibleHeaderLinks(value))), []);
  useEffect(() => {
    if (open) mobileNav.current?.querySelector("a")?.focus();
  }, [open]);

  if (pathname === "/studio") return null;

  const renderLink = ({ label, href }: PortfolioNavLink) => (
    <Link key={href + label} href={href.startsWith("#") ? "/" + href : href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)} className="portfolio-link px-1 py-2 text-sm font-medium text-[var(--muted)]">
      {label}
    </Link>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]" onKeyDown={event => {
      if (event.key !== "Escape" || !open) return;
      setOpen(false);
      button.current?.focus();
    }}>
      <div className="relative mx-auto flex min-h-[66px] max-w-[88rem] items-center justify-between gap-4 px-6 sm:px-10 lg:px-12">
        <Link href="/#home" onClick={() => setOpen(false)} aria-label="Rudresh Patel home" className="portfolio-link text-xl font-black tracking-[-.08em]">RP.</Link>
        <nav aria-label="Portfolio" className="hidden items-center gap-5 md:flex lg:gap-7">
          {links.map(renderLink)}
        </nav>
        <div className="flex items-center gap-3 sm:gap-5">
          {isAdmin && <Link href="/studio" aria-label="Open Studio" className="portfolio-link p-1.5"><Settings className="size-4" aria-hidden="true" /></Link>}
          <Link href="/#contact" onClick={() => setOpen(false)} className="portfolio-link whitespace-nowrap border border-[var(--line)] px-3 py-2 text-xs font-semibold hover:border-[var(--text)]">
            Contact <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
          <button ref={button} type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="portfolio-mobile-nav" onClick={() => setOpen(value => !value)} className="portfolio-link p-1.5 md:hidden">
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
        <nav ref={mobileNav} hidden={!open} id="portfolio-mobile-nav" aria-label="Mobile portfolio navigation" className="absolute inset-x-0 top-full border-b border-[var(--line)] bg-[var(--bg)] px-6 py-3 md:hidden">
          <div className="grid grid-cols-2 gap-1">{links.map(renderLink)}</div>
        </nav>
      </div>
    </header>
  );
}
