import { CONTACT_EMAIL } from "@/lib/site-config";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const DEFAULT_CLASS = "font-medium text-zinc-900 underline dark:text-zinc-50";

/**
 * HTML for a mailto link that Cloudflare Email Obfuscation leaves alone. Without the
 * `email_off` comments Cloudflare replaces the address with a script-decoded placeholder,
 * so crawlers and visitors without JavaScript see no plain address.
 */
export function plainEmailHtml(email: string = CONTACT_EMAIL, className: string = DEFAULT_CLASS): string {
  const e = escapeHtml(email);
  return `<!--email_off--><a href="mailto:${e}" class="${escapeHtml(className)}">${e}</a><!--/email_off-->`;
}

/** The contact address as a plain-text mailto link. The address is a constant, so the HTML is safe. */
export function PlainEmail({ email = CONTACT_EMAIL, className = DEFAULT_CLASS }: { email?: string; className?: string }) {
  return <span dangerouslySetInnerHTML={{ __html: plainEmailHtml(email, className) }} />;
}
