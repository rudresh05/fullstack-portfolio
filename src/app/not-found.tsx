import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-3xl content-center gap-5 px-6 py-28">
      <p className="font-mono text-sm text-[var(--muted)]">404</p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Page not found</h1>
      <p className="muted-text">This page is no longer available or its address has changed.</p>
      <Link href="/" className="btn-primary mt-2 w-fit rounded-md px-4 py-2.5 text-sm font-semibold">Back to portfolio</Link>
    </main>
  );
}
