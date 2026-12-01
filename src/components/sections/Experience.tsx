"use client";

import { useEffect, useState } from "react";

import { EXPERIENCES, ONETUZA_EXPERIENCE } from "@/constants";
import { subscribeSetting } from "@/lib/content-store";

type ExperienceItem = {
  title: string;
  company: string;
  dateRange: string;
  achievements: string[];
};

const defaults: ExperienceItem[] = EXPERIENCES.map(item => ({
  ...item,
  achievements: [...item.achievements],
}));

function isOneTuzaRole(item: ExperienceItem) {
  return item.company.trim().toLowerCase() === "onetuza" &&
    item.title.trim().toLowerCase() === "sde-1";
}

export default function Experience() {
  const [items, setItems] = useState(defaults);
  useEffect(() => subscribeSetting<ExperienceItem[]>("experiences", saved => {
    if (!saved) {
      setItems(defaults);
      return;
    }
    setItems(saved.some(isOneTuzaRole) ? saved : [ONETUZA_EXPERIENCE, ...saved]);
  }), []);

  if (!items.length) return null;

  return (
    <section id="experience" aria-labelledby="experience-title" className="portfolio-section">
      <h2 id="experience-title" className="portfolio-heading">Experience</h2>
      <ol className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
        {items.map(item => (
          <li key={item.company + item.title + item.dateRange} className="grid gap-3 py-6 sm:grid-cols-[minmax(8rem,.4fr)_1fr] sm:gap-8 sm:py-8">
            <p className="muted-text font-mono text-sm">
              {isOneTuzaRole(item) && /^2026\s*[-–—]\s*present$/i.test(item.dateRange.trim())
                ? ONETUZA_EXPERIENCE.dateRange
                : item.dateRange}
            </p>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">{item.title}</h3>
              <p className="muted-text mt-1">{item.company}</p>
              {item.achievements.length > 0 && (
                <ul className="muted-text mt-4 max-w-2xl list-outside list-disc space-y-2 pl-4 text-sm leading-relaxed sm:text-base">
                  {item.achievements.map((point, index) => <li key={index}>{point}</li>)}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
