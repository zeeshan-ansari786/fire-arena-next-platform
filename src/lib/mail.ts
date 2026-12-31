import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";

export type MailConfig =
  | { mode: "local" }
  | {
      mode: "smtp";
      host: string;
      port: number;
      secure: boolean;
      user: string;
      pass: string;
      from: string;
    }
  | { mode: "brevo"; apiKey: string; from: string };

type MailEnv = Record<string, string | undefined>;

/**
 * Resolve mail configuration from environment variables.
 *
 * Modes:
 * - "local"  : mail catcher writing to .local-mail/inbox.jsonl (default outside production)
 * - "smtp"   : generic SMTP via nodemailer (default in production).
 *              Free preset: Mailjet free plan — SMTP_HOST=in-v3.mailjet.com,
 *              SMTP_PORT=587, SMTP_USER=<Mailjet API key>, SMTP_PASS=<Mailjet secret key>,
 *              SMTP_FROM=<verified sender>. Free plan: 6,000 emails/month, 200/day, no card.
 *              Any other free SMTP provider works with the same variables.
 * - "brevo"  : optional legacy Brevo HTTP API (only when MAIL_MODE=brevo is set explicitly)
 *
 * Error messages name missing variables only; secret values are never included.
 */
export function resolveMailConfig(env: MailEnv = process.env): MailConfig {
  const mode = (env.MAIL_MODE ?? (env.NODE_ENV === "production" ? "smtp" : "local"))
    .trim()
    .toLowerCase();

  if (mode === "local") return { mode: "local" };

  if (mode === "smtp") {
    const host = env.SMTP_HOST?.trim();
    const user = env.SMTP_USER?.trim();
    const pass = env.SMTP_PASS;
    const from = env.SMTP_FROM?.trim();
    const missing = [
      ...(!host ? ["SMTP_HOST"] : []),
      ...(!user ? ["SMTP_USER"] : []),
      ...(!pass ? ["SMTP_PASS"] : []),
      ...(!from ? ["SMTP_FROM"] : []),
    ];
    if (missing.length > 0) {
      throw new Error(`Email delivery unavailable: missing ${missing.join(", ")}`);
    }
    const port = Number(env.SMTP_PORT ?? "587");
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error("Email delivery unavailable: SMTP_PORT must be a valid port number");
    }
    // Port 465 = implicit TLS (secure). Ports 587/25 = STARTTLS upgrade.
    return { mode: "smtp", host: host!, port, secure: port === 465, user: user!, pass: pass!, from: from! };
  }

  if (mode === "brevo") {
    const apiKey = env.BREVO_API_KEY;
    const from = env.SMTP_FROM?.trim();
    if (!apiKey || !from) {
      throw new Error("Email delivery unavailable: Brevo sender not configured");
    }
    return { mode: "brevo", apiKey, from };
  }

  throw new Error("Email delivery unavailable: MAIL_MODE must be local, smtp or brevo");
}

export async function sendMail(to: string, subject: string, text: string) {
  const config = resolveMailConfig();

  if (config.mode === "local") {
    const dir = path.join(process.cwd(), ".local-mail");
    await mkdir(dir, { recursive: true });
    await appendFile(
      path.join(dir, "inbox.jsonl"),
      JSON.stringify({ to, subject, text, at: new Date().toISOString() }) + "\n",
    );
    return { provider: "local-catcher" };
  }

  if (config.mode === "smtp") {
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.pass },
    });
    await transporter.sendMail({ from: config.from, to, subject, text });
    return { provider: "smtp" };
  }

  const email = config.from.match(/<([^>]+)>/)?.[1] ?? config.from;
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": config.apiKey, "content-type": "application/json" },
    body: JSON.stringify({
      sender: { email, name: "Fire Arena" },
      to: [{ email: to }],
      subject,
      textContent: text,
    }),
  });
  if (!res.ok) throw new Error("Email provider rejected the message");
  return { provider: "brevo" };
}
