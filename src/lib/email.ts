import "server-only";
import { site } from "./site";

export function emailConfigured() {
  return !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Einfaches, robustes HTML-Layout für alle Mails. `lines` sind Klartext. */
export function layout(title: string, lines: string[], cta?: { label: string; href: string }) {
  const body = lines.map((l) => `<p style="margin:0 0 14px;line-height:1.55">${esc(l)}</p>`).join("");
  const button = cta
    ? `<p style="margin:24px 0"><a href="${esc(cta.href)}" style="background:#e5141b;color:#fff;padding:12px 20px;text-decoration:none;font-weight:700;display:inline-block">${esc(cta.label)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#0a0a0a;color:#f2f2f2;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-weight:900;letter-spacing:.08em;text-transform:uppercase;margin:0 0 24px">Coach <span style="color:#ff3b3b">Zajshoo</span></p>
<h1 style="font-size:22px;margin:0 0 18px">${esc(title)}</h1>${body}${button}
<p style="color:#8a8a8a;font-size:12px;margin-top:32px">${esc(site.brand)} · ${esc(site.url)}</p>
</div></body></html>`;
}

export async function sendEmail(to: string, subject: string, html: string) {
  if (!emailConfigured()) {
    console.info(`[email] nicht konfiguriert – würde senden an ${to}: ${subject}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, html }),
    });
    if (!res.ok) console.error("[email] Fehler", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("[email] Fehler", err);
    return false;
  }
}

export async function notifyAdmin(subject: string, lines: string[]) {
  const to = process.env.ADMIN_EMAIL;
  if (!to) return false;
  return sendEmail(to, subject, layout(subject, lines, { label: "Zum Admin", href: `${site.url}/admin` }));
}
