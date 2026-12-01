"use client";

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  addBlog,
  addProject,
  fetchSetting,
  saveSetting,
  removeBlog,
  removeProject,
  seedFirestoreDefaults,
  slugify,
  subscribeBlogs,
  subscribeProjects,
  type ManagedBlog,
  type ManagedProject,
} from "@/lib/content-store";
import { isPublicProfileUrl } from "@/lib/portfolio-navigation";
import GeneralWorkspace from "@/components/studio/GeneralWorkspace";
import ResumeWorkspace, { type StudioExperience, type StudioSkill, type StudioSkillGroup } from "@/components/studio/ResumeWorkspace";
import { useAuth } from "@/components/providers/auth-provider";
import { CONTACT_INFO, EXPERIENCES, HERO_SETTINGS, NAV_LINKS, SKILL_GROUPS, SKILL_MARQUEE, SOCIAL_LINKS } from "@/constants";
import { 
  Plus, Trash2, Image as ImageIcon,
  Save, Clock, BookOpen, Camera, Search, Sparkles, LayoutDashboard, LayoutGrid, User, ArrowUpRight,
  FileText, Briefcase, Settings2, Menu, X, ChevronRight, LogOut, Home, Globe
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

type ProjectForm = {
  title: string;
  description: string;
  tech: string;
  link: string;
  imageUrl: string;
  featured: boolean;
};

type BlogForm = {
  title: string;
  excerpt: string;
  content: string;
  date: string;
  readTime: string;
};

type StudioErrors = {
  project: Partial<Record<keyof ProjectForm, string>>;
  blog: Partial<Record<keyof BlogForm, string>>;
  settings: string[];
};

type SectionId = "overview" | "general" | "resume" | "projects" | "blogs";
type ContentSection = "projects" | "blogs";

const primaryAction = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#b9ccff] px-4 text-sm font-semibold text-[#16203b] transition-colors hover:bg-[#d3dfff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b9ccff] disabled:cursor-wait disabled:opacity-50";
const secondaryAction = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--line)] px-3 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[#7087b6] hover:bg-white/5 disabled:opacity-50";

const studioSections = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, description: "Manage the content on your public portfolio." },
  { id: "general", label: "General settings", icon: Settings2, description: "Manage navigation, your portrait, and contact details." },
  { id: "resume", label: "Experience & skills", icon: Briefcase, description: "Edit your experience timeline and technical skills." },
  { id: "projects", label: "Projects", icon: LayoutGrid, description: "Preview a new project or manage published work." },
  { id: "blogs", label: "Articles", icon: FileText, description: "Preview a draft or manage published articles." },
] as const;

function StudioOverview({ projects, articles, loaded, pending, onNavigate, onCreate }: {
  projects: ManagedProject[];
  articles: ManagedBlog[];
  loaded: boolean;
  pending: number;
  onNavigate: (section: SectionId) => void;
  onCreate: (section: ContentSection) => void;
}) {
  const cards = [
    { label: "Projects", count: projects.length, action: "Manage projects", section: "projects", icon: LayoutGrid },
    { label: "Articles", count: articles.length, action: "Manage articles", section: "blogs", icon: FileText },
    { label: "Settings", count: pending ? "Unsaved changes" : loaded ? "Up to date" : "Loading", action: "Open settings", section: "general", icon: Settings2 },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map(({ label, count, action, section, icon: Icon }) => (
          <section key={label} aria-label={label} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 text-sm text-[var(--muted)]">{label}<Icon className="size-4 shrink-0" aria-hidden="true" /></div>
            <p className="mt-3 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">{count}</p>
            <button type="button" onClick={() => onNavigate(section)} className="portfolio-link mt-4 text-xs font-medium text-[var(--muted)]">{action}<ArrowUpRight className="size-3.5" aria-hidden="true" /></button>
          </section>
        ))}
      </div>

      <section aria-labelledby="studio-quick-actions" className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5">
        <h2 id="studio-quick-actions" className="text-sm font-semibold">Quick actions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => onCreate("projects")} className={primaryAction}><Plus className="size-4" aria-hidden="true" /> Add project</button>
          <button type="button" onClick={() => onCreate("blogs")} className={secondaryAction}><Plus className="size-4" aria-hidden="true" /> Draft article</button>
          <Link href="/" target="_blank" rel="noreferrer" className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold">View portfolio <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="studio-overview-projects" className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="studio-overview-projects" className="text-sm font-semibold">Projects</h2>
            <button type="button" onClick={() => onNavigate("projects")} className="portfolio-link muted-text text-xs">View all <ArrowUpRight className="size-3" aria-hidden="true" /></button>
          </div>
          {projects.length ? <ul className="divide-y divide-[var(--line)]">{projects.slice(0, 4).map(project => <li key={project.id} className="flex items-center justify-between gap-2 py-2.5 text-sm"><span className="min-w-0 break-words">{project.title}</span>{project.featured && <span className="muted-text shrink-0 text-xs">Featured</span>}</li>)}</ul> :
            <p className="muted-text text-sm">No projects published yet.</p>}
        </section>
        <section aria-labelledby="studio-overview-articles" className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="studio-overview-articles" className="text-sm font-semibold">Articles</h2>
            <button type="button" onClick={() => onNavigate("blogs")} className="portfolio-link muted-text text-xs">View all <ArrowUpRight className="size-3" aria-hidden="true" /></button>
          </div>
          {articles.length ? <ul className="divide-y divide-[var(--line)]">{articles.slice(0, 4).map(article => <li key={article.id} className="flex items-center justify-between gap-2 py-2.5 text-sm"><span className="min-w-0 break-words">{article.title}</span>{article.date && <span className="muted-text shrink-0 text-xs">{article.date}</span>}</li>)}</ul> :
            <p className="muted-text text-sm">No articles published yet.</p>}
        </section>
      </div>
    </div>
  );
}

type LibraryItem = { id: string; title: string; summary?: string; metadata?: string; href?: string };

function StudioLibrary({ collection, items, busy, loaded, onRemove }: {
  collection: ContentSection;
  items: LibraryItem[];
  busy: boolean;
  loaded: boolean;
  onRemove: (id: string) => Promise<boolean>;
}) {
  const [search, setSearch] = useState("");
  const [confirm, setConfirm] = useState<string | null>(null);
  const query = search.trim().toLowerCase();
  const visible = items.filter(item => [item.title, item.summary, item.metadata].some(value => value?.toLowerCase().includes(query)));
  const isProjects = collection === "projects";
  const Icon = isProjects ? LayoutGrid : FileText;
  const label = isProjects ? "Published projects" : "Published articles";

  return (
    <section aria-label={label} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-4 sm:px-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold">{label} {loaded && <span className="rounded-full bg-[#23314c] px-2 py-0.5 text-xs tabular-nums text-[#c8d7ff]">{items.length}</span>}</h2>
        <label className="flex w-full items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 focus-within:border-[#b9ccff] sm:w-64">
          <Search className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <input type="search" aria-label={"Search " + label.toLowerCase()} value={search} onChange={event => { setSearch(event.target.value); setConfirm(null); }} placeholder={isProjects ? "Search projects" : "Search articles"} className="h-9 min-w-0 w-full bg-transparent text-sm outline-none" />
        </label>
      </div>
      {!loaded ? <p role="status" className="muted-text p-6 text-sm">Loading {label.toLowerCase()}...</p> : visible.length ? (
        <>
        <div aria-hidden="true" className="hidden grid-cols-[minmax(0,1fr)_10rem_7rem] gap-4 border-b border-[var(--line)] bg-[var(--bg-soft)] px-6 py-3 text-xs font-medium text-[var(--muted)] sm:grid">
          <span>{isProjects ? "Project" : "Article"}</span><span>{isProjects ? "Placement" : "Date"}</span><span className="text-right">Actions</span>
        </div>
        <ul className="divide-y divide-[var(--line)]">
          {visible.map(item => (
            <li key={item.id} className="px-4 py-4 sm:px-6">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_7rem] sm:gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="hidden size-9 shrink-0 place-items-center rounded-lg border border-[var(--line)] bg-[var(--bg-soft)] text-[#b9ccff] sm:grid"><Icon className="size-4" aria-hidden="true" /></span>
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold">{item.title}</p>
                    {item.summary && <p className="muted-text mt-0.5 line-clamp-1 text-xs">{item.summary}</p>}
                    {item.metadata && <p className="muted-text mt-1 text-xs sm:hidden">{item.metadata}</p>}
                  </div>
                </div>
                <span className="muted-text hidden text-xs sm:block">{item.metadata || "Unspecified"}</span>
                <div className="flex items-center justify-end gap-1">
                  {item.href && <a href={item.href} target="_blank" rel="noreferrer" aria-label={"Open " + item.title} title="Open published item" className="rounded-lg p-2 text-[var(--muted)] hover:bg-white/10 hover:text-white"><ArrowUpRight className="size-4" aria-hidden="true" /></a>}
                  <button type="button" disabled={busy} onClick={() => setConfirm(confirm === item.id ? null : item.id)} aria-label={"Delete " + item.title} aria-expanded={confirm === item.id} className="rounded-lg p-2 text-[var(--muted)] hover:bg-white/10 hover:text-red-300 disabled:opacity-50"><Trash2 className="size-4" aria-hidden="true" /></button>
                </div>
              </div>
              {confirm === item.id && (
                <div className="mt-2 rounded-lg border border-red-300/25 p-3">
                  <p className="text-xs text-red-200">Remove this item from the public portfolio?</p>
                  <div className="mt-2 flex gap-3 text-xs font-semibold">
                    <button type="button" disabled={busy} onClick={async () => { if (await onRemove(item.id)) setConfirm(null); }} className="text-red-300 hover:underline">Delete</button>
                    <button type="button" disabled={busy} onClick={() => setConfirm(null)} className="text-[var(--muted)] hover:underline">Cancel</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
        {query && <p role="status" className="muted-text border-t border-[var(--line)] px-4 py-3 text-xs sm:px-6">{visible.length} of {items.length} shown</p>}
        </>
      ) : <p role="status" className="muted-text p-6 text-sm">{query ? "No items match your search." : "Nothing published yet."}</p>}
    </section>
  );
}

function StudioEditor({ title, description, busy, onClose, children }: {
  title: string;
  description: string;
  busy: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    element.querySelector("input")?.focus();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="studio-editor-title" aria-describedby="studio-editor-description" onCancel={event => {
      event.preventDefault();
      if (!busy) onClose();
    }} className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[40rem] overflow-y-auto border-l border-[var(--line)] bg-[var(--panel-strong)] p-0 text-[var(--text)] shadow-2xl backdrop:bg-black/65">
      <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[var(--line)] bg-[var(--panel-strong)] p-5 sm:px-7">
        <div>
          <h2 id="studio-editor-title" className="text-xl font-semibold tracking-tight">{title}</h2>
          <p id="studio-editor-description" className="muted-text mt-1 text-sm">{description}</p>
        </div>
        <button type="button" disabled={busy} onClick={onClose} aria-label="Close editor" className="rounded-lg p-2 text-[var(--muted)] hover:bg-white/10 hover:text-white disabled:opacity-50"><X className="size-5" aria-hidden="true" /></button>
      </header>
      {children}
    </dialog>
  );
}

function DraftPreview({ title, description, details, content }: {
  title: string;
  description: string;
  details: string[];
  content?: string;
}) {
  return (
    <details className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-4">
      <summary className="cursor-pointer py-3 text-sm font-semibold">Preview draft</summary>
      <div className="space-y-2 border-t border-[var(--line)] py-4">
        <h4 className="text-xl font-semibold">{title.trim() || "Untitled draft"}</h4>
        {details.length > 0 && <p className="muted-text text-xs">{details.join(" / ")}</p>}
        <p className="muted-text whitespace-pre-wrap break-words text-sm">{description.trim() || "Add a description to preview it here."}</p>
        {content?.trim() && <p className="max-h-48 overflow-auto whitespace-pre-wrap break-words border-t border-[var(--line)] pt-3 text-sm leading-relaxed">{content}</p>}
      </div>
    </details>
  );
}

function ImagePicker({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  const onPickImage = (file?: File) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[var(--text)]">{label}</label>
      {value ? (
        <div className="overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--bg-soft)]">
          <img src={value} alt={`${label} preview`} className="max-h-56 w-full object-cover" />
        </div>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <input
          value={value.startsWith("data:") ? "Selected image from your device" : value}
          onChange={(event) => onChange(event.target.value)}
          disabled={value.startsWith("data:")}
          placeholder="Image URL, e.g. /rudresh.jpg"
          className="field disabled:opacity-60"
        />
        <label className="inline-flex cursor-pointer items-center justify-center rounded-md border border-blue-500/35 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-300 hover:bg-blue-500/15">
          Pick Image
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            onChange={(event) => onPickImage(event.target.files?.[0])}
          />
        </label>
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-md border border-red-500/35 bg-red-500/10 px-4 py-2 text-sm text-red-300 hover:bg-red-500/15"
          >
            Remove
          </button>
        ) : null}
      </div>
      {hint ? <p className="text-xs muted-text">{hint}</p> : null}
    </div>
  );
}

const projectInitial: ProjectForm = {
  title: "",
  description: "",
  tech: "",
  link: "",
  imageUrl: "",
  featured: false,
};

const blogInitial: BlogForm = {
  title: "",
  excerpt: "",
  content: "",
  date: "",
  readTime: "5 min read",
};

const emptyErrors: StudioErrors = {
  project: {},
  blog: {},
  settings: [],
};

const defaultSkillGroups = (): StudioSkillGroup[] =>
  Object.entries(SKILL_GROUPS).map(([group, skills]) => ({
    group,
    skills: skills.map((skill) => ({ ...skill })),
  }));

const toSkillGroupForm = (value: unknown): StudioSkillGroup[] => {
  if (Array.isArray(value)) return value as StudioSkillGroup[];
  if (!value || typeof value !== "object") return defaultSkillGroups();

  return Object.entries(value as Record<string, { name: string; level?: string; years?: string }[]>).map(([group, skills]) => ({
    group,
    skills: Array.isArray(skills) ? skills.map((skill) => ({ ...skill })) : [],
  }));
};

const toSkillGroupSetting = (groups: StudioSkillGroup[]) =>
  Object.fromEntries(
    groups
      .map((group) => [
        group.group.trim(),
        group.skills
          .map((skill) => ({
            name: skill.name.trim(),
            level: skill.level?.trim(),
            years: skill.years?.trim(),
          }))
          .filter((skill) => skill.name),
      ])
      .filter(([group]) => Boolean(group)),
  );

export default function StudioPage() {
  const router = useRouter();
  const { user, loading, isAdmin, configured, logout } = useAuth();
  
  // Dashboard State
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editor, setEditor] = useState<ContentSection | null>(null);

  // Content State
  const [projects, setProjects] = useState<ManagedProject[]>([]);
  const [blogs, setBlogs] = useState<ManagedBlog[]>([]);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [blogsLoaded, setBlogsLoaded] = useState(false);
  const [projectForm, setProjectForm] = useState<ProjectForm>(projectInitial);
  const [blogForm, setBlogForm] = useState<BlogForm>(blogInitial);
  const [formErrors, setFormErrors] = useState<StudioErrors>(emptyErrors);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savedSettings, setSavedSettings] = useState<Record<string, string> | null>(null);
  
  // Settings State
  const [navLinks, setNavLinks] = useState<{ label: string; href: string }[]>(() => NAV_LINKS.map((link) => ({ ...link })));
  const [socialLinks, setSocialLinks] = useState<{ label: string; href: string; icon?: string }[]>(() => SOCIAL_LINKS.map((link) => ({ ...link })));
  const [skillMarquee, setSkillMarquee] = useState<StudioSkill[]>(() => SKILL_MARQUEE.map((skill) => ({ ...skill })));
  const [skillGroups, setSkillGroups] = useState<StudioSkillGroup[]>(defaultSkillGroups);
  const [experiences, setExperiences] = useState<StudioExperience[]>(() =>
    EXPERIENCES.map((experience) => ({ ...experience, achievements: [...experience.achievements] })),
  );
  const [contactInfo, setContactInfo] = useState<{ email?: string; message?: string }>({ ...CONTACT_INFO });
  const [heroSettings, setHeroSettings] = useState<{ imageUrl?: string }>({ ...HERO_SETTINGS });

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      router.replace("/login");
    }
  }, [isAdmin, loading, router, user]);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    const unsubProjects = subscribeProjects(items => {
      if (!active) return;
      setProjects(items);
      setProjectsLoaded(true);
    });
    const unsubBlogs = subscribeBlogs(items => {
      if (!active) return;
      setBlogs(items);
      setBlogsLoaded(true);
    });
    void Promise.all([
      fetchSetting("nav_links", NAV_LINKS.map(link => ({ ...link }))),
      fetchSetting("social_links", SOCIAL_LINKS.map(link => ({ ...link }))),
      fetchSetting("skill_marquee", SKILL_MARQUEE.map(skill => ({ ...skill }))),
      fetchSetting("skill_groups", SKILL_GROUPS),
      fetchSetting("experiences", EXPERIENCES.map(experience => ({ ...experience, achievements: [...experience.achievements] }))),
      fetchSetting("contact_info", { ...CONTACT_INFO }),
      fetchSetting("hero_settings", { ...HERO_SETTINGS }),
    ]).then(([nav, social, marquee, groups, roles, contact, hero]) => {
      if (!active) return;
      const skillForms = toSkillGroupForm(groups);
      setNavLinks(nav ?? []);
      setSocialLinks(social ?? []);
      setSkillMarquee(marquee ?? []);
      setSkillGroups(skillForms);
      setExperiences(roles ?? []);
      setContactInfo(contact ?? {});
      setHeroSettings(hero ?? {});
      const values = {
        nav_links: nav ?? [], social_links: social ?? [], skill_marquee: marquee ?? [],
        skill_groups: toSkillGroupSetting(skillForms), experiences: roles ?? [],
        contact_info: contact ?? {}, hero_settings: hero ?? {},
      };
      setSavedSettings({
        ...Object.fromEntries(Object.entries(values).map(([key, value]) => [key, JSON.stringify(value)])),
        skill_groups_draft: JSON.stringify(skillForms),
      });
    }).catch(() => {
      if (active) setError("Could not load portfolio settings. Reload Studio to try again.");
    });

    return () => {
      active = false;
      unsubProjects();
      unsubBlogs();
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!configured || !isAdmin) return;
    seedFirestoreDefaults().catch(() => {});
  }, [configured, isAdmin]);

  const settingValues = {
    nav_links: navLinks, social_links: socialLinks, skill_marquee: skillMarquee,
    skill_groups: toSkillGroupSetting(skillGroups), experiences,
    contact_info: contactInfo, hero_settings: heroSettings,
  };
  const skillGroupsDraft = JSON.stringify(skillGroups);
  const changedSettings = savedSettings ? Object.entries(settingValues).filter(([key, value]) => (
    key === "skill_groups" ? savedSettings.skill_groups_draft !== skillGroupsDraft : savedSettings[key] !== JSON.stringify(value)
  )) : [];
  const isSettingsSection = activeSection === "general" || activeSection === "resume";
  const hasUnsavedChanges = changedSettings.length > 0 ||
    JSON.stringify(projectForm) !== JSON.stringify(projectInitial) ||
    JSON.stringify(blogForm) !== JSON.stringify(blogInitial);

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsavedChanges]);

  const saveChanges = async () => {
    if (busy || !changedSettings.length || !validateSettings()) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      for (const [key, value] of changedSettings) {
        await saveSetting(key, value);
        setSavedSettings(previous => ({
          ...previous,
          [key]: JSON.stringify(value),
          ...(key === "skill_groups" ? { skill_groups_draft: skillGroupsDraft } : {}),
        }));
      }
      setNotice("Settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const onAddProject = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const projectErrors: StudioErrors["project"] = {};
    const payload = {
      title: projectForm.title.trim(),
      description: projectForm.description.trim(),
      tech: projectForm.tech.split(",").map((v) => v.trim()).filter(Boolean),
      link: projectForm.link.trim() || "#",
      imageUrl: projectForm.imageUrl.trim(),
      featured: projectForm.featured,
    };

    if (!payload.title) projectErrors.title = "Project title is required.";
    if (!payload.description) projectErrors.description = "Project description is required.";

    setFormErrors((current) => ({ ...current, project: projectErrors }));
    if (Object.keys(projectErrors).length > 0) return;

    try {
      setBusy(true);
      setError("");
      setNotice("");
      await addProject(payload);
      setProjectForm(projectInitial);
      setEditor(null);
      setNotice("Project added successfully.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to add project right now.");
    } finally {
      setBusy(false);
    }
  };

  const onAddBlog = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const blogErrors: StudioErrors["blog"] = {};
    const payload = {
      slug: slugify(blogForm.title),
      title: blogForm.title.trim(),
      excerpt: blogForm.excerpt.trim(),
      content: blogForm.content.trim() || blogForm.excerpt.trim(),
      date: blogForm.date || new Date().toISOString().slice(0, 10),
      readTime: blogForm.readTime.trim() || "5 min read",
    };

    if (!payload.title) blogErrors.title = "Blog title is required.";
    if (!payload.excerpt) blogErrors.excerpt = "Blog excerpt is required.";
    if (blogForm.date && Number.isNaN(new Date(blogForm.date).getTime())) {
      blogErrors.date = "Choose a valid date.";
    }

    setFormErrors((current) => ({ ...current, blog: blogErrors }));
    if (Object.keys(blogErrors).length > 0) return;

    try {
      setBusy(true);
      setError("");
      setNotice("");
      await addBlog(payload);
      setBlogForm(blogInitial);
      setEditor(null);
      setNotice("Blog added successfully.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to add blog right now.");
    } finally {
      setBusy(false);
    }
  };

  const onRemoveProject = async (id: string) => {
    if (busy) return false;
    try {
      setBusy(true);
      setError("");
      setNotice("");
      await removeProject(id);
      setNotice("Project deleted.");
      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to delete project right now.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const onRemoveBlog = async (id: string) => {
    if (busy) return false;
    try {
      setBusy(true);
      setError("");
      setNotice("");
      await removeBlog(id);
      setNotice("Blog deleted.");
      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to delete blog right now.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const validateSettings = () => {
    const settingsErrors: string[] = [];
    const changedKeys = new Set(changedSettings.map(([key]) => key));
    if (changedKeys.has("nav_links") && navLinks.some(link => !link.label.trim())) {
      settingsErrors.push("Each navigation link needs a label.");
    }
    if (changedKeys.has("social_links") && socialLinks.some(link => !link.label.trim() || (link.href !== "#" && !isPublicProfileUrl(link.href)))) {
      settingsErrors.push("Give each social profile a label and a valid HTTP or HTTPS URL.");
    }
    if (changedKeys.has("skill_marquee") && skillMarquee.some(skill => !skill.name.trim())) {
      settingsErrors.push("Name each featured skill before saving.");
    }
    if (changedKeys.has("skill_groups")) {
      const names = skillGroups.map(group => group.group.trim().toLowerCase());
      if (names.includes("") || new Set(names).size !== names.length) {
        settingsErrors.push("Give each skill list a unique name.");
      }
      if (skillGroups.some(group => group.skills.some(skill => !skill.name.trim()))) {
        settingsErrors.push("Name each skill before saving.");
      }
    }
    if (changedKeys.has("experiences") && experiences.some(role => !role.title.trim())) {
      settingsErrors.push("Give each experience entry a role title.");
    }
    setFormErrors((current) => ({ ...current, settings: settingsErrors }));
    return settingsErrors.length === 0;
  };

  if (loading || !user || !isAdmin) {
    return (
      <main className="mx-auto flex min-h-[65vh] w-full max-w-[calc(100vw-2rem)] items-center justify-center px-6">
        <p className="text-sm muted-text">Checking access...</p>
      </main>
    );
  }

  const section = studioSections.find(item => item.id === activeSection)!;
  function navigate(next: SectionId) {
    setActiveSection(next);
    setIsSidebarOpen(false);
    window.scrollTo(0, 0);
  }

  function openEditor(next: ContentSection) {
    navigate(next);
    setError("");
    setNotice("");
    setEditor(next);
  }

  const isContentSection = activeSection === "projects" || activeSection === "blogs";

  return (
    <div className="flex min-h-dvh bg-[var(--bg)] text-[var(--text)] [--bg:#10141c] [--bg-soft:#171e2a] [--line:#2a3548] [--muted:#aebbd0] [--panel:#161d29] [--panel-strong:#1b2331] [--text:#edf3ff]" onKeyDown={event => {
      if (event.key === "Escape") setIsSidebarOpen(false);
      if (isSettingsSection && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void saveChanges();
      }
    }}>
      {/* Sidebar Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-[70] w-64 transform border-r border-[var(--line)] bg-[var(--panel-strong)] transition-transform duration-300 ease-in-out md:sticky md:top-0 md:h-dvh md:shrink-0 md:translate-x-0 md:visible",
        isSidebarOpen ? "visible translate-x-0" : "invisible -translate-x-full"
      )}>
        <div className="flex h-full flex-col">
          <div className="flex h-[68px] items-center gap-3 border-b border-[var(--line)] px-5">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl border border-[#5773b1] bg-[#243558] text-xs font-bold text-[#dbe5ff]">RP</span>
            <div><p className="text-sm font-semibold">Portfolio Studio</p><p className="muted-text text-[11px]">Content management</p></div>
          </div>

          <nav id="studio-sections" aria-label="Studio sections" className="flex-1 space-y-1 p-4">
            {studioSections.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={activeSection === item.id ? "page" : undefined}
                  onClick={() => navigate(item.id)}
                  className={cn(
                    "flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                    activeSection === item.id 
                      ? "bg-[#28395a] text-[#dce6ff]"
                      : "text-[var(--muted)] hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-2 border-t border-[var(--line)] p-4">
            {user.email && <p className="truncate px-3 pb-1 text-xs text-[var(--muted)]" title={user.email}>{user.email}</p>}
            <Link href="/" className="flex items-center gap-3 rounded-md px-3 py-2 text-xs font-black opacity-60 hover:opacity-100">
              <Home className="h-4 w-4" /> Go to Website
            </Link>
            <button onClick={() => logout()} className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-xs font-black text-red-400 opacity-60 hover:opacity-100">
              <LogOut className="h-4 w-4" /> Logout Session
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-50 flex min-h-[68px] flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--bg)] px-4 py-3 sm:px-7">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open Studio sections" aria-expanded={isSidebarOpen} aria-controls="studio-sections" onClick={() => setIsSidebarOpen(value => !value)} className="rounded-lg border border-[var(--line)] p-2 md:hidden">
              <Menu className="size-5" aria-hidden="true" />
            </button>
            <p className="flex items-center gap-1.5 text-sm"><span className="muted-text hidden sm:inline">Studio</span><ChevronRight className="hidden size-3.5 text-[var(--muted)] sm:block" aria-hidden="true" /><span className="font-semibold">{section.label}</span></p>
          </div>

          {isSettingsSection && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="muted-text text-xs">{savedSettings ? changedSettings.length ? "Unsaved changes" : "Up to date" : "Loading settings"}</span>
              <button type="button" onClick={saveChanges} disabled={busy || changedSettings.length === 0} aria-keyshortcuts="Control+S Meta+S" className={primaryAction}>
                {busy ? <Clock className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
                {busy ? "Saving..." : "Save changes"}
              </button>
            </div>
          )}
        </header>

        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-7 md:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{section.label}</h1>
              <p className="muted-text mt-1 text-sm">{section.description}</p>
            </div>
            {isContentSection && (
              <button type="button" onClick={() => openEditor(activeSection)} className={primaryAction}>
                <Plus className="size-4" aria-hidden="true" /> {activeSection === "projects" ? "New project" : "New article"}
              </button>
            )}
          </div>
          {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-300/25 bg-emerald-400/5 p-3 text-sm text-emerald-200">{notice}</p>}
          {error && !editor && <p role="alert" className="mb-4 rounded-lg border border-red-300/25 bg-red-400/5 p-3 text-sm text-red-200">{error}</p>}
          {isSettingsSection && formErrors.settings.length > 0 && <p role="alert" className="mb-4 text-sm text-red-200">{formErrors.settings.join(" ")}</p>}

          {activeSection === "overview" && <StudioOverview projects={projects} articles={blogs} loaded={Boolean(savedSettings)} pending={changedSettings.length} onNavigate={navigate} onCreate={openEditor} />}

          {activeSection === "general" && savedSettings && (
            <GeneralWorkspace
              navLinks={navLinks}
              setNavLinks={setNavLinks}
              socialLinks={socialLinks}
              setSocialLinks={setSocialLinks}
              contactInfo={contactInfo}
              setContactInfo={setContactInfo}
              busy={busy}
              portraitEditor={
                <ImagePicker label="Portrait image" value={heroSettings.imageUrl || ""} onChange={imageUrl => setHeroSettings(current => ({ ...current, imageUrl }))} />
              }
            />
          )}

          {activeSection === "resume" && savedSettings && (
            <ResumeWorkspace
              featured={skillMarquee}
              groups={skillGroups}
              roles={experiences}
              setFeatured={setSkillMarquee}
              setGroups={setSkillGroups}
              setRoles={setExperiences}
              busy={busy}
            />
          )}

          {activeSection === "projects" && (
            <StudioLibrary key="projects" collection="projects" loaded={projectsLoaded} busy={busy} onRemove={onRemoveProject} items={projects.map(project => ({
              id: project.id,
              title: project.title,
              summary: project.description,
              metadata: project.featured ? "Featured" : "Portfolio",
              href: /^https?:\/\//i.test(project.link) ? project.link : undefined,
            }))} />
          )}

          {activeSection === "blogs" && (
            <StudioLibrary key="blogs" collection="blogs" loaded={blogsLoaded} busy={busy} onRemove={onRemoveBlog} items={blogs.map(blog => ({
              id: blog.id,
              title: blog.title,
              summary: blog.excerpt,
              metadata: blog.date,
              href: "/blog/" + encodeURIComponent(blog.slug || slugify(blog.title)),
            }))} />
          )}

          {editor === "projects" && (
            <StudioEditor title="New project" description="Publish a project to your portfolio." busy={busy} onClose={() => setEditor(null)}>
              <form onSubmit={onAddProject}>
                <fieldset disabled={busy} className="space-y-4 p-5 sm:p-7">
                  <label className="block space-y-1.5 text-sm font-medium">Project title
                    <input className="field text-sm" value={projectForm.title} onChange={event => setProjectForm(form => ({ ...form, title: event.target.value }))} />
                  </label>
                  <label className="block space-y-1.5 text-sm font-medium">Description
                    <textarea className="field text-sm" rows={4} value={projectForm.description} onChange={event => setProjectForm(form => ({ ...form, description: event.target.value }))} />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block space-y-1.5 text-sm font-medium">Technologies
                      <input className="field text-sm" placeholder="Next.js, TypeScript" value={projectForm.tech} onChange={event => setProjectForm(form => ({ ...form, tech: event.target.value }))} />
                    </label>
                    <label className="block space-y-1.5 text-sm font-medium">Project URL
                      <input className="field text-sm" inputMode="url" placeholder="https://..." value={projectForm.link} onChange={event => setProjectForm(form => ({ ...form, link: event.target.value }))} />
                    </label>
                  </div>
                  <ImagePicker label="Screenshot" value={projectForm.imageUrl} onChange={imageUrl => setProjectForm(form => ({ ...form, imageUrl }))} />
                  <label className="flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-3 text-sm">
                    <input type="checkbox" checked={projectForm.featured} onChange={event => setProjectForm(form => ({ ...form, featured: event.target.checked }))} className="size-4 accent-[#b9ccff]" />
                    Feature this project
                  </label>
                  <DraftPreview title={projectForm.title} description={projectForm.description} details={projectForm.tech.split(",").map(value => value.trim()).filter(Boolean)} />
                </fieldset>
                <div className="sticky bottom-0 border-t border-[var(--line)] bg-[var(--panel-strong)] px-5 py-4 sm:px-7">
                  {Object.values(formErrors.project).length > 0 && <p role="alert" className="mb-3 text-sm text-red-200">{Object.values(formErrors.project).join(" ")}</p>}
                  {error && <p role="alert" className="mb-3 text-sm text-red-200">{error}</p>}
                  <div className="flex justify-end gap-2">
                    <button type="button" disabled={busy} onClick={() => setEditor(null)} className={secondaryAction}>Close</button>
                    <button type="submit" disabled={busy} className={primaryAction}>{busy ? "Publishing..." : "Publish project"}</button>
                  </div>
                </div>
              </form>
            </StudioEditor>
          )}

          {editor === "blogs" && (
            <StudioEditor title="New article" description="Write, preview, and publish to your blog." busy={busy} onClose={() => setEditor(null)}>
              <form onSubmit={onAddBlog}>
                <fieldset disabled={busy} className="space-y-4 p-5 sm:p-7">
                  <label className="block space-y-1.5 text-sm font-medium">Article title
                    <input className="field text-sm" value={blogForm.title} onChange={event => setBlogForm(form => ({ ...form, title: event.target.value }))} />
                  </label>
                  <label className="block space-y-1.5 text-sm font-medium">Short summary
                    <textarea className="field text-sm" rows={2} value={blogForm.excerpt} onChange={event => setBlogForm(form => ({ ...form, excerpt: event.target.value }))} />
                  </label>
                  <label className="block space-y-1.5 text-sm font-medium">Article body
                    <textarea className="field text-sm" rows={9} value={blogForm.content} onChange={event => setBlogForm(form => ({ ...form, content: event.target.value }))} />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block space-y-1.5 text-sm font-medium">Publication date
                      <input type="date" className="field text-sm" value={blogForm.date} onChange={event => setBlogForm(form => ({ ...form, date: event.target.value }))} />
                    </label>
                    <label className="block space-y-1.5 text-sm font-medium">Read time
                      <input className="field text-sm" placeholder="5 min read" value={blogForm.readTime} onChange={event => setBlogForm(form => ({ ...form, readTime: event.target.value }))} />
                    </label>
                  </div>
                  <DraftPreview title={blogForm.title} description={blogForm.excerpt} details={[blogForm.date, blogForm.readTime].filter(Boolean)} content={blogForm.content} />
                </fieldset>
                <div className="sticky bottom-0 border-t border-[var(--line)] bg-[var(--panel-strong)] px-5 py-4 sm:px-7">
                  {Object.values(formErrors.blog).length > 0 && <p role="alert" className="mb-3 text-sm text-red-200">{Object.values(formErrors.blog).join(" ")}</p>}
                  {error && <p role="alert" className="mb-3 text-sm text-red-200">{error}</p>}
                  <div className="flex justify-end gap-2">
                    <button type="button" disabled={busy} onClick={() => setEditor(null)} className={secondaryAction}>Close</button>
                    <button type="submit" disabled={busy} className={primaryAction}>{busy ? "Publishing..." : "Publish article"}</button>
                  </div>
                </div>
              </form>
            </StudioEditor>
          )}
        </div>
      </main>
    </div>
  );
}
