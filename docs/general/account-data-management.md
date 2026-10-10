# Account Data Management

The Delete account button in Settings opens `/settings/delete-account`, which explains the permanent deletion and links to `/settings/export-data` to download account data before deletion. The export page downloads a JSON file from `GET /api/v1/users/me/export` containing `schema_version`, a UTC `exported_at` timestamp, the profile and nutrition goals in `user`, and all `foods` (including archived records), `meals`, and `weights`. On the deletion page, the red Delete account button opens the deletion confirmation dialog. Only confirming that dialog sends `DELETE /api/v1/users/me`; the authenticated session determines which account is deleted. The endpoint does not accept a user ID supplied by the client.

The user repository executes a database-level delete of the user. Existing `ON DELETE CASCADE` foreign keys permanently delete all records owned by that user in the same transaction:

- Profile and nutrition goals stored in `users`.
- All meals in `meals`, including planned and consumed meals.
- All foods in `foods`, including archived records with `deleted_at` set.
- Weight history in `weights`.
- Google identity links, email addresses, and provider subjects in `oauth_accounts`.
- All active, expired, and revoked sessions in `sessions`.

Deleting the account bypasses the restriction on disconnecting the last OAuth identity.

The request transaction commits on success and rolls back on failure. The endpoint returns `204 No Content`, clears the authentication cookie, and clears the OAuth flow session through the session middleware. The frontend clears cached account data without revalidation and redirects to login. A later Google sign-in creates a new account with no previous tracking data.

## Retention Exceptions

Sections 5 and 6 of the [privacy policy](../../legal/privacy-policy-v1.0.0.es.md) declare separate retention for technical logs, rights requests and replies, and data subject to legally required blocking. The deletion endpoint does not erase external logs or correspondence. Technical logs follow the [production log retention configuration](production-log-retention.md).
