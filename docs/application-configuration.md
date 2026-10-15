# Application configuration

`/admin/configuration` is restricted by the `manage-system-settings` Gate to active members of the protected `super-admin` group. Both GET and PUT routes check the Gate. Every update to authentication or registration role settings requires the current password, entered in a modal and validated server-side.

`app_settings` stores JSONB values. `SettingsRegistry` lists accepted keys, types, defaults, categories, validation rules and sensitive status. `SettingsService` reads registered defaults before the table exists, caches values, validates updates, writes them transactionally, invalidates changed keys, and records each change in the existing activity log. Installation calls `initialize()` once inside the setup transaction; it uses `firstOrCreate`, so repeated calls preserve edits. Deployments must run migrations before first-time setup.

Derived applications can register keys in `SettingsRegistry` using `register(key, category, type, default, rules, sensitive)`. Only register values with an actual backend consumer. Add a category form and enforce the key in the owning service or action. Never register credentials or deployment settings. Server-side authorization remains independent of feature settings.

Implemented keys: `general.display_name`, `authentication.registration_mode`, and `users.default_role`. Registration mode is public or disabled and is enforced on the form and submission. The default registration role must be a nonprivileged group without permissions. Sensitive changes require the current password on every save, independent of earlier session confirmation.

Remaining work: additional branding fields and image uploads; localization of date and money views; MFA policy, invitations, account approval, security alerts, audit retention, notifications, storage limits, maintenance, diagnostics, feature and integration registries, and privacy retention. These require backend enforcement before controls can be offered. Infrastructure secrets remain deployment controlled.
