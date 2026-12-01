import Link from "next/link";
import { ArrowUp } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mx-auto flex w-[min(calc(100%-3rem),72rem)] flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] py-7 text-sm">
      <p className="muted-text">&copy; {new Date().getFullYear()} Rudresh Patel. All rights reserved.</p>
      <nav aria-label="Footer" className="flex flex-wrap items-center gap-5">
        <Link href="/blog" className="portfolio-link muted-text">Blog</Link>
        <a href="#home" className="portfolio-link muted-text">Back to top <ArrowUp className="size-4" aria-hidden="true" /></a>
      </nav>
    </footer>
  );
}
