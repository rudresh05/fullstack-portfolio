"use client";

import { useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Globe, Image, Link2, Plus, Trash2 } from "lucide-react";
import { headerDestination, headerDestinations, visibleHeaderLinks, type PortfolioNavLink } from "@/lib/portfolio-navigation";

type SocialLink = PortfolioNavLink & { icon?: string };
type ContactInfo = { email?: string; message?: string };
type Setter<T> = Dispatch<SetStateAction<T>>;

const views = [
  { id: "navigation", label: "Navigation", icon: Link2 },
  { id: "profile", label: "Profile & contact", icon: Image },
  { id: "social", label: "Social links", icon: Globe },
] as const;
const panel = "min-w-0 rounded-2xl border border-[#303746] bg-[#171c26] p-5 sm:p-6";
const field = "field w-full min-w-0 text-sm";
const action = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#3a4760] px-3 text-sm font-medium text-[#c1d1fd] hover:bg-[#25324b] disabled:opacity-40";
const iconAction = "grid size-9 place-items-center rounded-md text-[#b4c1d6] hover:bg-[#2b3445] disabled:opacity-30";

function updateAt<T>(list: T[], index: number, change: Partial<T>) {
  return list.map((item, position) => position === index ? { ...item, ...change } : item);
}

export default function GeneralWorkspace({
  navLinks, setNavLinks, socialLinks, setSocialLinks, contactInfo, setContactInfo, portraitEditor, busy,
}: {
  navLinks: PortfolioNavLink[];
  setNavLinks: Setter<PortfolioNavLink[]>;
  socialLinks: SocialLink[];
  setSocialLinks: Setter<SocialLink[]>;
  contactInfo: ContactInfo;
  setContactInfo: Setter<ContactInfo>;
  portraitEditor: ReactNode;
  busy: boolean;
}) {
  const [view, setView] = useState<(typeof views)[number]["id"]>("navigation");
  const rows = navLinks.map((link, index) => ({ link, index, href: headerDestination(link) }))
    .filter(({ href }) => href !== "#home" && href !== "#contact");
  const preview = visibleHeaderLinks(navLinks);
  const nextDestination = headerDestinations.find(destination => !rows.some(row => row.href === destination.href));

  function moveLink(from: number, to: number) {
    setNavLinks(current => {
      const reordered = [...current];
      [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
      return reordered;
    });
  }

  return (
    <div className="space-y-5">
      <nav aria-label="General settings views" className="flex flex-wrap gap-2 border-b border-[#303746] pb-3">
        {views.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors ${view === id ? "bg-[#283959] text-[#e1e9ff]" : "text-[#aeb9cc] hover:bg-[#212a39] hover:text-white"}`}>
            <Icon size={16} />{label}
          </button>
        ))}
      </nav>

      <fieldset disabled={busy} className="min-w-0">
        {view === "navigation" && (
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <section className={panel}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">Menu links</h3>
                  <p className="mt-1 text-sm muted-text">Choose a public destination and set its display label.</p>
                </div>
                <button type="button" className={action} disabled={!nextDestination} onClick={() => {
                  if (nextDestination) setNavLinks(current => [...current, { ...nextDestination }]);
                }}><Plus size={16} /> Add link</button>
              </div>
              <ol className="mt-5 space-y-2">
                {rows.map(({ link, index, href }, position) => (
                  <li key={index} className="grid items-end gap-2 rounded-xl border border-[#303746] bg-[#121721] p-3 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,.8fr)_auto]">
                    <label className="grid gap-1.5 text-xs text-[#b4c1d6]">Label
                      <input className={field} value={link.label} onChange={e => setNavLinks(updateAt(navLinks, index, { label: e.target.value, href }))} />
                    </label>
                    <label className="grid gap-1.5 text-xs text-[#b4c1d6]">Destination
                      <select className={field} value={headerDestinations.some(destination => destination.href === href) ? href : ""} onChange={e => setNavLinks(updateAt(navLinks, index, { href: e.target.value }))}>
                        <option value="" disabled>Choose a public page</option>
                        {headerDestinations.map(destination => <option key={destination.href} value={destination.href}>{destination.label}</option>)}
                      </select>
                    </label>
                    <div className="flex items-center gap-0.5">
                      <button type="button" className={iconAction} aria-label={`Move ${link.label} up`} disabled={position === 0} onClick={() => moveLink(index, rows[position - 1].index)}><ArrowUp size={16} /></button>
                      <button type="button" className={iconAction} aria-label={`Move ${link.label} down`} disabled={position === rows.length - 1} onClick={() => moveLink(index, rows[position + 1].index)}><ArrowDown size={16} /></button>
                      <button type="button" className={`${iconAction} hover:text-red-300`} aria-label={`Remove ${link.label}`} onClick={() => setNavLinks(navLinks.filter((_, itemIndex) => itemIndex !== index))}><Trash2 size={16} /></button>
                    </div>
                  </li>
                ))}
              </ol>
              {!rows.length && <p className="mt-4 rounded-xl border border-dashed border-[#3a4760] p-4 text-sm muted-text">Add a link to populate your menu.</p>}
            </section>
            <aside className={panel}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-semibold">Header preview</h3>
                <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-[#c1d1fd] hover:underline">Open site <ExternalLink size={13} /></a>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#3a404d] bg-[#0a0a0a] p-3 text-xs text-[#f2f2f2]">
                <span title="Home" className="mr-1 font-bold">RP.</span>
                {preview.map((link, index) => <span key={index} className="break-all rounded px-1.5 py-1 text-[#ccc]">{link.label}</span>)}
                <span className="ml-auto rounded border border-[#444] px-2 py-1">Contact</span>
              </div>
              <p className="mt-3 text-sm muted-text">The logo links home. Contact stays available at the end of the menu.</p>
            </aside>
          </div>
        )}

        {view === "profile" && (
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <section className={panel}>
              <h3 className="mb-4 text-lg font-semibold">Homepage portrait</h3>
              {portraitEditor}
            </section>
            <section className={`${panel} space-y-4`}>
              <div>
                <h3 className="text-lg font-semibold">Public contact</h3>
                <p className="mt-1 text-sm muted-text">These details appear in the portfolio’s Contact section.</p>
              </div>
              <label className="grid gap-1.5 text-sm">Email address
                <input className={field} type="email" value={contactInfo.email ?? ""} onChange={e => setContactInfo({ ...contactInfo, email: e.target.value })} />
              </label>
              <label className="grid gap-1.5 text-sm">Contact message
                <textarea className={field} rows={4} value={contactInfo.message ?? ""} onChange={e => setContactInfo({ ...contactInfo, message: e.target.value })} />
              </label>
            </section>
          </div>
        )}

        {view === "social" && (
          <section className={panel}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">Public profiles</h3>
                <p className="mt-1 text-sm muted-text">Add the profiles you want visitors to find.</p>
              </div>
              <button type="button" className={action} onClick={() => setSocialLinks([...socialLinks, { label: "", href: "" }])}><Plus size={16} /> Add profile</button>
            </div>
            <ul className="mt-5 space-y-2">
              {socialLinks.map((link, index) => (
                <li key={index} className="grid items-end gap-3 rounded-xl border border-[#303746] bg-[#121721] p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)_minmax(7rem,1fr)_auto]">
                  <label className="grid gap-1.5 text-xs text-[#b4c1d6]">Label
                    <input className={field} value={link.label} onChange={e => setSocialLinks(updateAt(socialLinks, index, { label: e.target.value }))} />
                  </label>
                  <label className="grid gap-1.5 text-xs text-[#b4c1d6]">Profile URL
                    <input className={field} type="url" placeholder="https://…" value={link.href === "#" ? "" : link.href} onChange={e => setSocialLinks(updateAt(socialLinks, index, { href: e.target.value }))} />
                  </label>
                  <label className="grid gap-1.5 text-xs text-[#b4c1d6]">Icon
                    <select className={field} value={link.icon ?? ""} onChange={e => setSocialLinks(updateAt(socialLinks, index, { icon: e.target.value }))}>
                      <option value="">Website</option>
                      <option value="github">GitHub</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="twitter">X / Twitter</option>
                      <option value="leetcode">LeetCode</option>
                      <option value="geeksforgeeks">GeeksforGeeks</option>
                      <option value="mail">Email</option>
                      {link.icon && !["github", "linkedin", "twitter", "leetcode", "geeksforgeeks", "mail"].includes(link.icon) && <option value={link.icon}>{link.icon}</option>}
                    </select>
                  </label>
                  <button type="button" className={`${iconAction} hover:text-red-300`} aria-label={`Remove ${link.label || "profile"}`} onClick={() => setSocialLinks(socialLinks.filter((_, itemIndex) => itemIndex !== index))}><Trash2 size={16} /></button>
                </li>
              ))}
            </ul>
            {!socialLinks.length && <p className="mt-4 rounded-xl border border-dashed border-[#3a4760] p-4 text-sm muted-text">No social profiles added.</p>}
          </section>
        )}
      </fieldset>
    </div>
  );
}

