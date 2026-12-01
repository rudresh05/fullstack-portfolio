"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Briefcase, ChevronRight, Code2, Plus, Search, Trash2 } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export type StudioSkill = { name: string; level?: string; years?: string };
export type StudioSkillGroup = { group: string; skills: StudioSkill[] };
export type StudioExperience = { title: string; company: string; dateRange: string; achievements: string[] };

type Props = {
  featured: StudioSkill[];
  groups: StudioSkillGroup[];
  roles: StudioExperience[];
  setFeatured: Dispatch<SetStateAction<StudioSkill[]>>;
  setGroups: Dispatch<SetStateAction<StudioSkillGroup[]>>;
  setRoles: Dispatch<SetStateAction<StudioExperience[]>>;
  busy: boolean;
};

const control = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--line)] px-3 text-xs font-semibold text-[var(--text)] hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9ccff] disabled:opacity-35";
const field = "field mt-1.5 block text-sm";
const panel = "rounded-2xl border border-[var(--line)] bg-[var(--panel)]";

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const nextIndex = index + direction;
  if (nextIndex < 0 || nextIndex >= items.length) return items;
  const next = [...items];
  [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
  return next;
}

export default function ResumeWorkspace({ featured, groups, roles, setFeatured, setGroups, setRoles, busy }: Props) {
  const [tab, setTab] = useState<"skills" | "experience">("skills");
  const [collection, setCollection] = useState(-1);
  const [skillIndex, setSkillIndex] = useState(0);
  const [roleIndex, setRoleIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [confirmGroup, setConfirmGroup] = useState(false);

  const group = collection < 0 ? undefined : groups[collection];
  const skills = group?.skills ?? featured;
  const editingSkills = tab === "skills";
  const index = editingSkills ? skillIndex : roleIndex;
  const total = editingSkills ? skills.length : roles.length;
  const selected = total ? Math.min(index, total - 1) : -1;
  const skill = editingSkills && selected >= 0 ? skills[selected] : undefined;
  const role = !editingSkills && selected >= 0 ? roles[selected] : undefined;
  const query = search.trim().toLowerCase();
  const entries = (editingSkills
    ? skills.map(item => ({ title: item.name || "Untitled skill", detail: [item.level, item.years].filter(Boolean).join(" / ") }))
    : roles.map(item => ({ title: item.title || "Untitled role", detail: [item.company, item.dateRange].filter(Boolean).join(" / ") }))
  ).map((item, position) => ({ ...item, position })).filter(item => (item.title + " " + item.detail).toLowerCase().includes(query));

  function changeSkills(update: (items: StudioSkill[]) => StudioSkill[]) {
    if (!group) {
      setFeatured(update);
    } else {
      setGroups(items => items.map((item, position) => position === collection ? { ...item, skills: update(item.skills) } : item));
    }
  }

  function pick(position: number) {
    if (editingSkills) setSkillIndex(position);
    else setRoleIndex(position);
  }

  function updateSkill(patch: Partial<StudioSkill>) {
    changeSkills(items => items.map((item, position) => position === selected ? { ...item, ...patch } : item));
  }

  function updateRole(patch: Partial<StudioExperience>) {
    setRoles(items => items.map((item, position) => position === selected ? { ...item, ...patch } : item));
  }

  function addEntry() {
    setSearch("");
    if (editingSkills) changeSkills(items => [...items, { name: "" }]);
    else setRoles(items => [...items, { title: "", company: "", dateRange: "", achievements: [] }]);
    pick(total);
  }

  function removeEntry() {
    if (editingSkills) changeSkills(items => items.filter((_, position) => position !== selected));
    else setRoles(items => items.filter((_, position) => position !== selected));
    pick(Math.max(0, selected - 1));
  }

  function reorder(direction: -1 | 1) {
    if (editingSkills) changeSkills(items => moveItem(items, selected, direction));
    else setRoles(items => moveItem(items, selected, direction));
    pick(selected + direction);
  }

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Experience and skills view" className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-1">
        <button type="button" aria-pressed={editingSkills} onClick={() => { setTab("skills"); setSearch(""); }} className={"inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold " + (editingSkills ? "bg-[#28395a] text-[#dce6ff]" : "muted-text hover:bg-white/5")}><Code2 className="size-4" aria-hidden="true" /> Skills</button>
        <button type="button" aria-pressed={!editingSkills} onClick={() => { setTab("experience"); setSearch(""); }} className={"inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold " + (!editingSkills ? "bg-[#28395a] text-[#dce6ff]" : "muted-text hover:bg-white/5")}><Briefcase className="size-4" aria-hidden="true" /> Experience</button>
      </div>

      <fieldset disabled={busy} className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(240px,.75fr)_minmax(0,1.25fr)]">
        <section aria-label={editingSkills ? "Skills list" : "Experience list"} className={panel}>
          <div className="space-y-3 border-b border-[var(--line)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">{editingSkills ? "Skill library" : "Career timeline"} <span className="muted-text ml-1 text-xs tabular-nums">{total}</span></h2>
              <button type="button" onClick={addEntry} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#b9ccff] px-3 text-xs font-semibold text-[#16203b] hover:bg-[#d3dfff] disabled:opacity-50"><Plus className="size-4" aria-hidden="true" /> {editingSkills ? "Add skill" : "Add role"}</button>
            </div>
            {editingSkills && (
              <label className="block text-xs font-medium text-[var(--muted)]">Skill list
                <select className={field} value={group ? collection : -1} onChange={event => { setCollection(Number(event.target.value)); setSkillIndex(0); setSearch(""); setConfirmGroup(false); }}>
                  <option value={-1}>Featured skills</option>
                  {groups.map((item, position) => <option key={position} value={position}>{item.group || "Untitled list"}</option>)}
                </select>
              </label>
            )}
            <label className="flex items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 focus-within:border-[#b9ccff]">
              <Search className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
              <input type="search" aria-label={editingSkills ? "Search skills" : "Search experience"} placeholder={editingSkills ? "Search skills" : "Search roles"} value={search} onChange={event => setSearch(event.target.value)} className="h-9 min-w-0 w-full bg-transparent text-sm outline-none" />
            </label>
          </div>
          {entries.length ? (
            <ul className="max-h-[26rem] divide-y divide-[var(--line)] overflow-y-auto">
              {entries.map(item => (
                <li key={item.position}>
                  <button type="button" aria-current={selected === item.position ? "true" : undefined} onClick={() => pick(item.position)} className={"flex w-full items-center justify-between gap-2 border-l-2 px-4 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#b9ccff] sm:px-5 " + (selected === item.position ? "border-[#b9ccff] bg-[#202e48]" : "border-transparent hover:bg-white/5")}>
                    <span className="min-w-0"><span className="block break-words text-sm font-semibold">{item.title}</span>{item.detail && <span className="muted-text block text-xs">{item.detail}</span>}</span>
                    <ChevronRight className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : <p role="status" className="muted-text p-5 text-sm">{query ? "Nothing matches your search." : editingSkills ? "No skills in this list yet." : "No roles added yet."}</p>}
          {editingSkills && (
            <details className="border-t border-[var(--line)] p-4 sm:px-5">
              <summary className="cursor-pointer text-sm font-medium">{group ? "Manage this list" : "Manage skill lists"}</summary>
              <p className="muted-text mt-2 text-xs">These lists organize editing in Studio. The portfolio shows one grid.</p>
              {group && (
                <label className="mt-3 block text-xs text-[var(--muted)]">List name
                  <input className={field} value={group.group} onChange={event => setGroups(items => items.map((item, position) => position === collection ? { ...item, group: event.target.value } : item))} />
                </label>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={control} onClick={() => {
                  setGroups(items => [...items, { group: "", skills: [] }]);
                  setCollection(groups.length);
                  setSkillIndex(0);
                  setSearch("");
                  setConfirmGroup(false);
                }}><Plus className="size-3.5" aria-hidden="true" /> Add list</button>
                {group && <button type="button" className={control + " text-red-200"} onClick={() => setConfirmGroup(value => !value)}>{confirmGroup ? "Cancel removal" : "Remove list"}</button>}
                {group && confirmGroup && <button type="button" className={control + " text-red-200"} onClick={() => {
                  setGroups(items => items.filter((_, position) => position !== collection));
                  setCollection(-1);
                  setSkillIndex(0);
                  setSearch("");
                  setConfirmGroup(false);
                }}>Remove list and its skills</button>}
              </div>
            </details>
          )}
        </section>

        <section aria-label={editingSkills ? "Skill editor" : "Role editor"} className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] p-4 sm:p-5">
            <div>
              <h2 className="text-base font-semibold">{editingSkills ? "Skill details" : "Role details"}</h2>
              {selected >= 0 && <p className="muted-text mt-1 text-xs">{selected + 1} of {total}</p>}
            </div>
            {selected >= 0 && (
              <div className="flex flex-wrap gap-1.5">
                <button type="button" aria-label="Move up" title="Move up" disabled={selected === 0} onClick={() => reorder(-1)} className={control}><ArrowUp className="size-4" aria-hidden="true" /></button>
                <button type="button" aria-label="Move down" title="Move down" disabled={selected >= total - 1} onClick={() => reorder(1)} className={control}><ArrowDown className="size-4" aria-hidden="true" /></button>
                <button type="button" onClick={removeEntry} className={control + " text-red-200"}><Trash2 className="size-4" aria-hidden="true" /> Remove</button>
              </div>
            )}
          </div>
          {skill ? (
            <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
              <label className="text-sm font-medium sm:col-span-2">Skill name
                <input className={field} value={skill.name} onChange={event => updateSkill({ name: event.target.value })} placeholder="TypeScript" />
              </label>
              <label className="text-sm font-medium">Level
                <input className={field} value={skill.level || ""} onChange={event => updateSkill({ level: event.target.value })} placeholder="Intermediate" />
              </label>
              <label className="text-sm font-medium">Experience
                <input className={field} value={skill.years || ""} onChange={event => updateSkill({ years: event.target.value })} placeholder="2 years" />
              </label>
            </div>
          ) : role ? (
            <div className="space-y-4 p-4 sm:p-5">
              <label className="block text-sm font-medium">Role title
                <input className={field} value={role.title} onChange={event => updateRole({ title: event.target.value })} />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">Company
                  <input className={field} value={role.company} onChange={event => updateRole({ company: event.target.value })} />
                </label>
                <label className="text-sm font-medium">Date range
                  <input className={field} value={role.dateRange} onChange={event => updateRole({ dateRange: event.target.value })} placeholder="2025 – Present" />
                </label>
              </div>
              <div className="space-y-2 border-t border-[var(--line)] pt-4">
                <h3 className="text-sm font-semibold">Achievements</h3>
                {role.achievements.map((point, position) => (
                  <div key={position} className="flex items-start gap-2">
                    <textarea aria-label={"Achievement " + (position + 1)} rows={2} className={field + " min-w-0 flex-1"} value={point} onChange={event => updateRole({ achievements: role.achievements.map((item, i) => i === position ? event.target.value : item) })} />
                    <button type="button" aria-label={"Remove achievement " + (position + 1)} onClick={() => updateRole({ achievements: role.achievements.filter((_, i) => i !== position) })} className={control + " mt-1 text-red-200"}><Trash2 className="size-4" aria-hidden="true" /></button>
                  </div>
                ))}
                <button type="button" onClick={() => updateRole({ achievements: [...role.achievements, ""] })} className={control}><Plus className="size-4" aria-hidden="true" /> Add achievement</button>
              </div>
            </div>
          ) : <p className="muted-text p-5 text-sm">{editingSkills ? "Add a skill to start editing." : "Add a role to start editing."}</p>}
        </section>
      </fieldset>
    </div>
  );
}
