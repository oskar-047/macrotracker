export const authErrorTranslationKeys = {
  provider_unavailable: "auth.errors.provider_unavailable",
  access_cancelled: "auth.errors.access_cancelled",
  email_not_verified: "auth.errors.email_not_verified",
  invalid_state: "auth.errors.invalid_state",
  account_conflict: "auth.errors.account_conflict",
  internal_error: "auth.errors.internal_error",
} as const;

export function getAuthErrorTranslationKey(code: string | null): string {
  if (code && Object.hasOwn(authErrorTranslationKeys, code)) {
    return authErrorTranslationKeys[code as keyof typeof authErrorTranslationKeys];
  }

  return authErrorTranslationKeys.internal_error;
}
