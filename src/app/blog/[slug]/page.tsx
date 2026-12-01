"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { fetchBlogs, slugify, type ManagedBlog } from "@/lib/content-store";

export default function BlogDetailPage() {
  const params = useParams<{ slug: string }>();
  const [posts, setPosts] = useState<ManagedBlog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs()
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  const post = useMemo(
    () => posts.find((item) => (item.slug || slugify(item.title)) === params.slug),
    [params.slug, posts],
  );

  if (loading) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center justify-center px-6">
        <p className="muted-text text-sm">Loading article...</p>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-3xl px-6 pb-16 pt-28">
        <h1 className="text-4xl font-semibold tracking-tight">Article not found</h1>
        <p className="muted-text mt-3 text-sm">This article may have been deleted or renamed.</p>
        <Link href="/blog" className="btn-secondary mt-6 inline-flex rounded-md px-4 py-2 text-sm font-black">
          Back to Blog
        </Link>
      </main>
    );
  }

  const paragraphs = (post.content || post.excerpt)
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-5 pb-16 pt-28 sm:px-8 sm:pt-32">
      <Link href="/blog" className="accent-text text-sm font-semibold hover:underline">
        Back to blog
      </Link>

      <article className="mt-7">
        <header className="border-b border-[var(--line)] pb-7">
          <p className="muted-text text-sm">{[post.date, post.readTime].filter(Boolean).join(" / ")}</p>
          <h1 className="text-balance mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">{post.title}</h1>
          {post.content && post.excerpt && <p className="muted-text mt-5 text-lg leading-relaxed">{post.excerpt}</p>}
        </header>

        <div className="mt-7 space-y-5">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-wrap break-words text-base leading-8 text-[var(--text)]">
              {paragraph}
            </p>
          ))}
        </div>
      </article>
    </main>
  );
}
