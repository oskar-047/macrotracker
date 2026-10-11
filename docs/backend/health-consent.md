# Health consent

## Authentication flow

1. Google authentication creates or identifies the account before asking for health consent.
2. If a current `nutrition_and_weight_tracking` consent exists, the callback issues a regular session.
3. Otherwise, it redirects to `/consent`, clears the regular session cookie and issues a dedicated `pending_consent` cookie containing the user ID and a signed issuance timestamp, valid for ten minutes.

The pending credential is signed directly using `itsdangerous.URLSafeTimedSerializer`, with `oauth_session_secret`, the dedicated salt `macrotrack.pending-consent.v1` and HMAC-SHA256. It is signed, not encrypted. The backend validates its signature and age with `max_age=600`; browser cookie expiration is not the only enforcement. Validation does not renew the token.

The `pending_consent` cookie is HttpOnly, Secure in production, SameSite Strict and restricted to `/auth/consent`. Acceptance, account deletion and withdrawal clear it using that same path. A Google login that issues a regular session also clears any previous pending credential.

The pending credential is not stored in PostgreSQL and is never accepted by regular authenticated endpoints. If it expires, the user must authenticate with Google again.

The consent screen offers acceptance without a rejection or account-deletion action. Closing the tab does not delete the pending account. The next Google authentication returns it to the consent screen.

## Consent endpoints

| Method and path | Behavior |
| --- | --- |
| `GET /auth/consent` | Validates the pending credential and returns the current consent text version. |
| `POST /auth/consent` | Requires explicit `accepted: true`, the current `text_version` and a same-origin request. Records consent and issues the regular session. |
| `DELETE /auth/consent/withdraw` | Requires a regular session and deletes the account. Available as a direct withdrawal endpoint. |

Acceptance records consent and creates the regular session in the same database transaction. Repeated acceptance is serialized using the user row lock. The pending credential is cleared after success.

The withdrawal endpoint deletes account-owned records, consent records and sessions through database cascades, and clears authentication cookies.

In Settings, the withdrawal button first explains that withdrawal requires account deletion. Confirming this prompt navigates to the existing `/settings/delete-account` page without withdrawing consent or deleting anything yet. The final deletion confirmation on that page calls `DELETE /api/v1/users/me`, reusing the regular account deletion flow to remove the account, consent records and associated data.

Consent endpoints are defined in `src/api/consent_router.py`. Google authentication endpoints remain in `src/api/auth_router.py`. Pending credential signing, validation and cookie handling are defined in `src/core/pending_consent.py`, and `src/api/deps/consent_deps.py` reads the cookie and supplies the verified user ID. Both routers use `src/core/auth_cookies.py` to issue regular session cookies.

## Stored records and export

The `consents` table records:

- `user_id`.
- `purpose`.
- `text_version`.
- `accepted_at`.
- Nullable `withdrawn_at`.

Withdrawal currently deletes the account and its consent rows rather than retaining a withdrawal history.

The account JSON export includes consent records under `consents` alongside profile, foods, meals and weights.

## Consent text and versioning

The checkbox wording is archived in:

- `legal/health-consent-v1.0.0.en.md`.
- `legal/health-consent-v1.0.0.es.md`.

Do not edit a published consent text in place. For a new version:

1. Create new text files.
2. Update both backend and frontend version constants and imports.
3. Review whether existing sessions must be revoked when a new purpose or consent requirement is introduced.
