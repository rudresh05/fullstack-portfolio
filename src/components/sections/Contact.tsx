"use client";

import { FormEvent, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AtSign, Copy, Phone, Send } from "lucide-react";

import { CONTACT_INFO, SOCIAL_LINKS } from "@/constants";
import { isPublicProfileUrl } from "@/lib/portfolio-navigation";
import { fetchSetting, subscribeSetting } from "@/lib/content-store";
import SocialIcon, { socialBrand } from "./SocialIcon";
import { cn } from "@/lib/utils";

const EXPO_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

type ContactFormErrors = {
  name?: string;
  email?: string;
  message?: string;
};

function FloatingField({
  id,
  label,
  type = "text",
  as = "input",
  error,
}: {
  id: keyof ContactFormErrors;
  label: string;
  type?: string;
  as?: "input" | "textarea";
  error?: string;
}) {
  const sharedClass =
    "peer w-full border-0 border-b bg-transparent px-0 pb-2 pt-5 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]";

  return (
    <label htmlFor={id} className="relative block">
      {as === "textarea" ? (
        <textarea id={id} name={id} rows={5} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={cn(sharedClass, "resize-none", error ? "border-red-400/70" : "border-[var(--line)]")} placeholder=" " />
      ) : (
        <input id={id} name={id} type={type} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={cn(sharedClass, error ? "border-red-400/70" : "border-[var(--line)]")} placeholder=" " />
      )}
      <span className="pointer-events-none absolute left-0 top-4 text-sm text-[var(--muted)] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-1 peer-focus:text-xs peer-focus:text-[var(--accent)] peer-[:not(:placeholder-shown)]:top-1 peer-[:not(:placeholder-shown)]:text-xs">
        {label}
      </span>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-xs text-red-400">
          {error}
        </p>
      ) : null}
    </label>
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [socials, setSocials] = useState(() => SOCIAL_LINKS);
  const [contact, setContact] = useState(() => CONTACT_INFO);

  useEffect(() => {
    fetchSetting("social_links", SOCIAL_LINKS).then((v) => setSocials(v ?? SOCIAL_LINKS));
    fetchSetting("contact_info", CONTACT_INFO).then((v) => setContact(v ?? CONTACT_INFO));

    const unsubS = subscribeSetting("social_links", (v) => setSocials(v ?? SOCIAL_LINKS));
    const unsubC = subscribeSetting("contact_info", (v) => setContact(v ?? CONTACT_INFO));

    return () => {
      unsubS();
      unsubC();
    };
  }, []);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email ?? CONTACT_INFO.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const onCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(contact.phone ?? CONTACT_INFO.phone);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 1600);
    } catch {
      setCopiedPhone(false);
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const nextErrors: ContactFormErrors = {};

    if (!name) nextErrors.name = "Please enter your name.";
    if (!email) {
      nextErrors.email = "Please enter your email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!message) nextErrors.message = "Please write a message.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 1200));
    setSubmitting(false);
    event.currentTarget.reset();
  };

  return (
    <section id="contact" className="portfolio-section">
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.7, ease: EXPO_OUT }} className="py-3">
          <h2 className="portfolio-heading">Get in touch</h2>
          <p className="muted-text mt-4 max-w-md text-sm leading-7">{contact.message}</p>

          <div className="mt-7 rounded-lg border border-[var(--line)] p-4">
            <p className="muted-text text-xs uppercase tracking-[0.18em]">Email</p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="break-all text-sm font-bold text-[var(--text)]">{contact.email}</span>
              <button type="button" onClick={onCopy} className="btn-secondary inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-black">
                <Copy className="h-4 w-4" /> Copy
              </button>
            </div>
          </div>

          <AnimatePresence>
            {copied ? (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.35, ease: EXPO_OUT }} className="mt-3 inline-flex rounded-md border border-[var(--line)] px-3 py-1 text-xs text-[var(--text)]">
                Email copied.
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="mt-4 rounded-lg border border-[var(--line)] p-4">
            <p className="muted-text text-xs uppercase tracking-[0.18em]">Phone / WhatsApp</p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="break-all text-sm font-bold text-[var(--text)]">{contact.phone ?? CONTACT_INFO.phone}</span>
              <div className="flex items-center gap-2">
                <a href={`tel:${contact.phone ?? CONTACT_INFO.phone}`} className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-black">
                  <Phone className="h-4 w-4" /> Call
                </a>
                <button type="button" onClick={onCopyPhone} className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-black">
                  <Copy className="h-4 w-4" /> Copy
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {copiedPhone ? (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.35, ease: EXPO_OUT }} className="mt-3 inline-flex rounded-md border border-[var(--line)] px-3 py-1 text-xs text-[var(--text)]">
                Phone copied.
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="mt-8 flex items-center gap-3">
            {socials.filter(item => isPublicProfileUrl(item.href)).map((item) => {

              return (
                <a key={item.label} href={item.href} target="_blank" rel="noreferrer" aria-label={item.label} className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[var(--line)] text-[var(--text)] transition hover:-translate-y-0.5 hover:bg-[color-mix(in_srgb,var(--text)_7%,transparent)]">
                  <SocialIcon brand={socialBrand(item)} />
                </a>
              );
            })}
          </div>
        </motion.div>

        <motion.form initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.75, ease: EXPO_OUT }} noValidate onSubmit={onSubmit} className="panel-strong rounded-lg p-6 sm:p-8">
          <div className="space-y-4">
            <FloatingField id="name" label="Name" error={errors.name} />
            <FloatingField id="email" label="Email" type="email" error={errors.email} />
            <FloatingField id="message" label="Message" as="textarea" error={errors.message} />
          </div>

          <button type="submit" disabled={submitting} className={cn("btn-primary mt-6 inline-flex min-w-36 items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-black transition", submitting ? "cursor-not-allowed opacity-60" : "hover:-translate-y-0.5")}>
            <Send className="h-4 w-4" /> {submitting ? "Sending..." : "Send Message"}
          </button>
        </motion.form>
      </div>
    </section>
  );
}
