"use client";

import { useEffect, useState } from "react";
import { Atom, Braces, Code2, Coffee, Container, Database, FlaskConical, GitBranch, Globe, Layers, Leaf, Network, Server, Smartphone, SquareTerminal } from "lucide-react";
import { SKILL_GROUPS, SKILL_MARQUEE } from "@/constants";
import { subscribeSetting } from "@/lib/content-store";

type Skill = { name: string; level: string; years: string };
type SkillGroups = Record<string, readonly Skill[]>;

const skillIcons = {
  react: Atom, "next.js": Layers, java: Coffee, mongodb: Leaf, "node.js": Server,
  sql: Database, mysql: Database, postgresql: Database, git: GitBranch, docker: Container,
  "data structures": Network, express: SquareTerminal, python: Braces, "html/css": Globe,
  tailwind: Layers, "tailwind css": Layers, firebase: Database, kotlin: Smartphone,
  tensorflow: FlaskConical,
};

function skillKey(name: string) {
  const key = name.trim().toLowerCase();
  return key === "tailwind" ? "tailwind css" : key;
}

function SkillIcon({ name }: { name: string }) {
  const key = skillKey(name);
  if (key === "javascript" || key === "typescript") {
    return <span aria-hidden="true" className="grid size-8 place-items-end rounded-[2px] bg-current p-0.5"><span className="font-mono text-base font-black leading-none text-[var(--bg)]">{key === "javascript" ? "JS" : "TS"}</span></span>;
  }
  const Icon = skillIcons[key as keyof typeof skillIcons] || Code2;
  return <Icon aria-hidden="true" className="size-8" strokeWidth={1.4} />;
}

export default function Skills() {
  const [groups, setGroups] = useState<SkillGroups>(SKILL_GROUPS);
  const [featured, setFeatured] = useState<readonly Skill[]>(SKILL_MARQUEE);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    const unsubscribeGroups = subscribeSetting<SkillGroups>("skill_groups", value => setGroups(value ?? SKILL_GROUPS));
    const unsubscribeFeatured = subscribeSetting<readonly Skill[]>("skill_marquee", value => setFeatured(value ?? SKILL_MARQUEE));
    return () => { unsubscribeGroups(); unsubscribeFeatured(); };
  }, []);

  const all = new Map([...featured, ...Object.values(groups).flat()].map(skill => [skillKey(skill.name), skill]));

  if (!all.size) return null;

  return (
    <section id="skills" aria-labelledby="skills-title" className="portfolio-section text-center">
      <h2 id="skills-title" className="font-serif text-[clamp(1.85rem,4.3vw,3rem)] font-semibold uppercase leading-tight tracking-[.085em] text-[var(--text)]">Technical expertise</h2>
      <div aria-hidden="true" className="mx-auto mt-3 h-px w-10 bg-[var(--text)]" />
      <ul className="mx-auto mt-9 flex max-w-[60rem] flex-wrap justify-center gap-3 lg:gap-4">
        {[...all].map(([key, skill]) => {
          const open = selected === key;
          const details = [skill.level, skill.years].filter(Boolean).join(" / ");
          return (
            <li key={key} className="min-w-0 shrink-0 basis-[calc((100%_-_.75rem)/2)] sm:basis-[calc((100%_-_1.5rem)/3)] lg:basis-[calc((100%_-_5rem)/6)]">
              {details ? (
                <button type="button" aria-expanded={open} aria-label={skill.name + (open ? ", " + details : ", show experience")} onClick={() => setSelected(open ? "" : key)} className="group flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[#0b0b0b] px-3 py-4 text-[var(--muted)] transition-colors hover:border-neutral-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  <SkillIcon name={skill.name} />
                  <span className="break-words font-serif text-xs font-semibold uppercase tracking-wide sm:text-sm">{skill.name}</span>
                  {open ? <span className="text-[11px] leading-tight text-white">{details}</span> : <span aria-hidden="true" className="mt-1 h-px w-8 bg-[var(--line)] group-hover:bg-neutral-600" />}
                </button>
              ) : (
                <div className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[#0b0b0b] px-3 py-4 text-[var(--muted)]">
                  <SkillIcon name={skill.name} />
                  <span className="break-words font-serif text-xs font-semibold uppercase tracking-wide sm:text-sm">{skill.name}</span>
                  <span aria-hidden="true" className="mt-1 h-px w-8 bg-[var(--line)]" />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
