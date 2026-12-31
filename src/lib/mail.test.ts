import { describe, expect, it } from "vitest";
import { resolveMailConfig } from "./mail";

const smtpEnv = {
  SMTP_HOST: "in-v3.mailjet.com",
  SMTP_PORT: "587",
  SMTP_USER: "test-user",
  SMTP_PASS: "test-pass",
  SMTP_FROM: "Fire Arena <no-reply@example.com>",
};

describe("resolveMailConfig", () => {
  it("defaults to local catcher outside production", () => {
    expect(resolveMailConfig({})).toEqual({ mode: "local" });
    expect(resolveMailConfig({ NODE_ENV: "development" })).toEqual({ mode: "local" });
  });

  it("defaults to generic smtp in production (not brevo)", () => {
    const config = resolveMailConfig({ NODE_ENV: "production", ...smtpEnv });
    expect(config.mode).toBe("smtp");
  });

  it("selects smtp with Mailjet free preset values on port 587 (STARTTLS)", () => {
    expect(resolveMailConfig({ MAIL_MODE: "smtp", ...smtpEnv })).toEqual({
      mode: "smtp",
      host: "in-v3.mailjet.com",
      port: 587,
      secure: false,
      user: "test-user",
      pass: "test-pass",
      from: "Fire Arena <no-reply@example.com>",
    });
  });

  it("uses implicit TLS (secure) on port 465", () => {
    const config = resolveMailConfig({ MAIL_MODE: "smtp", ...smtpEnv, SMTP_PORT: "465" });
    expect(config).toMatchObject({ mode: "smtp", port: 465, secure: true });
  });

  it("defaults SMTP port to 587 when unset", () => {
    const { SMTP_PORT: _port, ...withoutPort } = smtpEnv;
    expect(resolveMailConfig({ MAIL_MODE: "smtp", ...withoutPort })).toMatchObject({
      port: 587,
      secure: false,
    });
  });

  it("names missing smtp variables without leaking secret values", () => {
    let message = "";
    try {
      resolveMailConfig({ MAIL_MODE: "smtp", SMTP_PASS: "super-secret-value" });
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }
    expect(message).toContain("SMTP_HOST");
    expect(message).toContain("SMTP_USER");
    expect(message).toContain("SMTP_FROM");
    expect(message).not.toContain("super-secret-value");
  });

  it("rejects an invalid SMTP port", () => {
    expect(() =>
      resolveMailConfig({ MAIL_MODE: "smtp", ...smtpEnv, SMTP_PORT: "not-a-port" }),
    ).toThrow(/SMTP_PORT/);
  });

  it("keeps brevo as explicit legacy opt-in only", () => {
    expect(
      resolveMailConfig({
        MAIL_MODE: "brevo",
        BREVO_API_KEY: "test-key",
        SMTP_FROM: "Fire Arena <no-reply@example.com>",
      }),
    ).toEqual({
      mode: "brevo",
      apiKey: "test-key",
      from: "Fire Arena <no-reply@example.com>",
    });
    expect(() => resolveMailConfig({ MAIL_MODE: "brevo" })).toThrow(/Brevo/);
  });

  it("rejects unknown modes", () => {
    expect(() => resolveMailConfig({ MAIL_MODE: "carrier-pigeon" })).toThrow(/MAIL_MODE/);
  });
});
