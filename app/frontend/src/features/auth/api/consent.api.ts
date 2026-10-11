import { http } from "@/shared/api/http";

export const CONSENT_TEXT_VERSION = "1.0.0";

export function getPendingConsent(): Promise<{ text_version: string }> {
  return http("/auth/consent");
}

export function acceptHealthConsent(): Promise<void> {
  return http("/auth/consent", {
    method: "POST",
    body: { accepted: true, text_version: CONSENT_TEXT_VERSION },
  });
}

export function withdrawHealthConsent(): Promise<void> {
  return http("/auth/consent/withdraw", { method: "DELETE" });
}
