import { Globe, Mail } from "lucide-react";

type Profile = { label: string; icon?: string };

export function socialBrand({ label, icon }: Profile) {
  const value = (icon || label).trim().toLowerCase();
  return value === "x" ? "twitter" : value;
}

export default function SocialIcon({ brand }: { brand: string }) {
  const className = "size-[1.125rem] shrink-0";
  const paths = {
    geeksforgeeks: <path d="M12 12H2a5 5 0 0 0 10 0Zm0 0h10a5 5 0 0 1-10 0ZM3 8l3-3m15 3-3-3" fill="none" stroke="#2f9e5a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
    github: <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.2-1.5 6.2-6.8a5.3 5.3 0 0 0-1.4-3.7 4.9 4.9 0 0 0-.1-3.7s-1.1-.3-3.8 1.4a13 13 0 0 0-7 0C5.3 1 4.2 1.3 4.2 1.3A4.9 4.9 0 0 0 4.1 5a5.3 5.3 0 0 0-1.4 3.7c0 5.3 3.2 6.5 6.2 6.8A3.4 3.4 0 0 0 8 18.1V22" />,
    linkedin: <path fill="currentColor" d="M5.3 8.5H2V22h3.3zM3.65 2a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM22 22h-3.3v-6.6c0-1.8-.6-3-2.3-3-1.8 0-2.7 1.3-2.7 3V22h-3.3V8.5h3.3v1.8a4.5 4.5 0 0 1 4-2.1c3 0 4.3 1.8 4.3 5.2z" />,
    twitter: <path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.4L5.5 22H2.4l7.3-8.4L1 2h6.5l4.4 6.7L18.9 2Zm-1.1 18h1.7L6.6 3.9H4.8L17.8 20Z" />,
    leetcode: <g fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path stroke="currentColor" d="m13 3-8 8a5 5 0 0 0 0 7l2 2" /><path stroke="#ffa116" d="m18 8-3-3a4 4 0 0 0-5 0m-3 15a5 5 0 0 0 7 0l3-3" /><path stroke="currentColor" d="M10 13h11" /></g>,
  };

  if (brand === "mail") return <Mail className={className} aria-hidden="true" />;
  if (!Object.hasOwn(paths, brand)) return <Globe className={className} aria-hidden="true" />;
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true">{paths[brand as keyof typeof paths]}</svg>;
}

