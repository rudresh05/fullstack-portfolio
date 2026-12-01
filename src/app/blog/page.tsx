"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";

import { slugify, subscribeBlogs, type ManagedBlog } from "@/lib/content-store";

export default function BlogPage() {
  const [posts, setPosts] = useState<ManagedBlog[] | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => subscribeBlogs(setPosts), []);

  const search = query.trim().toLowerCase();
  const results = posts?.filter(post => !search || [post.title, post.excerpt].some(value => (value || "").toLowerCase().includes(search)));

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-28 sm:px-8 sm:pt-32">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-[var(--line)] pb-6">
        <div>
          <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">Blog</h1>
          <p className="muted-text mt-3 max-w-md leading-relaxed">Notes on building software and what I learn along the way.</p>
        </div>
        <label className="flex h-11 w-full items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 focus-within:border-[var(--accent-strong)] sm:w-64">
          <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <input type="search" aria-label="Search articles" placeholder="Search articles" value={query} onChange={event => setQuery(event.target.value)} className="w-full bg-transparent text-sm outline-none" />
        </label>
      </header>
      {!results ? <p role="status" className="muted-text">Loading articles...</p> : results.length ? (
        <ul className="divide-y divide-[var(--line)]">
          {results.map(post => (
            <li key={post.id}>
              <Link href={`/blog/${post.slug || slugify(post.title)}`} className="group flex items-start justify-between gap-4 rounded-md py-5 focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
                <div className="min-w-0">
                  <p className="muted-text text-xs">{[post.date, post.readTime].filter(Boolean).join(" / ")}</p>
                  <h2 className="mt-1 text-xl font-semibold group-hover:text-[var(--accent-strong)]">{post.title}</h2>
                  {post.excerpt && <p className="muted-text mt-2 text-sm leading-relaxed">{post.excerpt}</p>}
                </div>
                <ArrowUpRight className="mt-4 h-5 w-5 shrink-0 text-[var(--muted)] group-hover:text-[var(--accent-strong)]" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div role="status" className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5 text-[var(--muted)]">
          {search ? "No articles match your search." : "No articles published yet."}
          {search && <button type="button" onClick={() => setQuery("")} className="ml-2 text-[var(--text)] underline underline-offset-4">Clear search</button>}
        </div>
      )}
    </main>
  );
}
