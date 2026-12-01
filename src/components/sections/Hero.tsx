"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, Languages } from "lucide-react";

import { HERO_SETTINGS, SOCIAL_LINKS } from "@/constants";
import { isPublicProfileUrl } from "@/lib/portfolio-navigation";
import SocialIcon, { socialBrand } from "./SocialIcon";
import { subscribeSetting } from "@/lib/content-store";

const names = [
  { lang: "en", value: "Rudresh Patel" },
  { lang: "hi", value: "\u0930\u0941\u0926\u094d\u0930\u0947\u0936 \u092a\u091f\u0947\u0932" },
  { lang: "gu", value: "\u0ab0\u0ac1\u0aa6\u0acd\u0ab0\u0ac7\u0ab6 \u0aaa\u0a9f\u0ac7\u0ab2" },
  { lang: "te", value: "\u0c30\u0c41\u0c26\u0c4d\u0c30\u0c47\u0c36\u0c4d \u0c2a\u0c1f\u0c47\u0c32\u0c4d" },
  { lang: "ta", value: "\u0bb0\u0bc1\u0ba4\u0bcd\u0bb0\u0bc7\u0bb7\u0bcd \u0baa\u0b9f\u0bcd\u0b9f\u0bc7\u0bb2\u0bcd" },
  { lang: "kn", value: "\u0cb0\u0cc1\u0ca6\u0ccd\u0cb0\u0cc7\u0cb6 \u0caa\u0c9f\u0cc7\u0cb2\u0ccd" },
];

export default function Hero() {
  const [socials, setSocials] = useState(() => SOCIAL_LINKS);
  const [settings, setSettings] = useState<{ imageUrl?: string }>(() => HERO_SETTINGS);
  const [nameIndex, setNameIndex] = useState(0);

  useEffect(() => {
    const unsubscribeSocials = subscribeSetting<typeof SOCIAL_LINKS>("social_links", value => setSocials(value ?? SOCIAL_LINKS));
    const unsubscribeHero = subscribeSetting<{ imageUrl?: string }>("hero_settings", value => setSettings(value ?? HERO_SETTINGS));
    return () => { unsubscribeSocials(); unsubscribeHero(); };
  }, []);

  const name = names[nameIndex];
  const profiles = [...socials, ...SOCIAL_LINKS.filter(profile => !socials.some(social => socialBrand(social) === profile.icon))];

  return (
    <>
      <section id="home" aria-labelledby="portfolio-name" className="mx-auto flex min-h-[min(100svh,60rem)] w-full max-w-[78rem] flex-col justify-center px-6 pb-10 pt-24 sm:px-10 lg:px-12">
        <div className="flex flex-1 flex-col justify-center py-8 sm:py-12">
          <p className="mb-5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted)] sm:text-sm">Full-stack developer</p>
          <h1 id="portfolio-name" className="portfolio-title uppercase">
            Rudresh <span>Patel</span>
          </h1>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 border-t border-[var(--line)] pt-5 text-sm sm:mt-9">
            <a href="#projects" className="portfolio-link font-semibold">Selected work <ArrowDown className="size-4" aria-hidden="true" /></a>
            <a href="#contact" className="portfolio-link muted-text">Get in touch <ArrowUpRight className="size-4" aria-hidden="true" /></a>
          </div>
        </div>
        <nav aria-label="Social links" className="flex flex-wrap gap-x-5 gap-y-2">
          {profiles.map(profile => {
            const brand = socialBrand(profile);
            const label = brand === "twitter" ? "X" : profile.label;
            const content = <><SocialIcon brand={brand} />{label}</>;
            return isPublicProfileUrl(profile.href) ? (
              <a key={profile.label} href={profile.href} target="_blank" rel="noreferrer" className="portfolio-link muted-text text-sm hover:text-[var(--text)]">
                {content}
              </a>
            ) : (
              <span key={profile.label} className="inline-flex items-center gap-2 text-sm muted-text" title={label + " profile URL pending"}>
                {content}
              </span>
            );
          })}
        </nav>
      </section>

      <section id="about" aria-labelledby="about-title" className="portfolio-section">
        <div className="grid gap-8 md:grid-cols-[1.2fr_.8fr] md:items-center lg:gap-16">
          <div>
            <h2 id="about-title" className="portfolio-heading">About me</h2>
            <p className="mt-5 max-w-xl text-xl leading-relaxed sm:text-2xl">I build web applications and developer tools, and explore machine learning and Android development.</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
              <Link href="/blog" className="portfolio-link font-semibold">Read the blog <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
              <button type="button" onClick={() => setNameIndex(index => (index + 1) % names.length)} title="Show my name in another language" aria-label="Show my name in another language" className="portfolio-link muted-text">
                <Languages className="size-4" aria-hidden="true" />
                <span lang={name.lang} aria-live="polite">{name.value}</span>
              </button>
            </div>
          </div>
          {settings.imageUrl && (
            <figure className="relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-sm border border-[var(--line)] bg-[var(--panel)] md:justify-self-end">
              <Image src={settings.imageUrl} alt="Rudresh Patel" fill sizes="(min-width: 768px) 420px, 100vw" className="object-cover object-center grayscale" />
            </figure>
          )}
        </div>
      </section>
    </>
  );
}
