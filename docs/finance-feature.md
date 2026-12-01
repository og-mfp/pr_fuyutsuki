# Finance feature and future business features

Finance is an application-owned feature, **not a standalone or installable package**. It uses the application's authentication, database, routes, Inertia layout, activity log and deployment process. Its ledger is global: everyone with the relevant permission can access the same entries; there is no tenant, organization, account or per-user isolation.

## Where it lives

| Responsibility                                      | Location                                                           |
| --------------------------------------------------- | ------------------------------------------------------------------ |
| Entry model, validation, report queries and exports | `app/Finance/`                                                     |
| Database table and initial owner permissions        | `database/migrations/2026_11_27_000002_create_finance_entries.php` |
| Authenticated, verified and permission-gated routes | `routes/web.php`                                                   |
| Permission catalog and gates                        | `config/permissions.php`, `app/Providers/AppServiceProvider.php`   |
| Navigation                                          | `resources/js/lib/app-navigation.ts`                               |
| Inertia page and PDF template                       | `resources/js/pages/finance/`, `resources/views/finance/`          |
| Behavioral and browser tests                        | `tests/Feature/FinanceTest.php`, `tests/Browser/finance.spec.ts`   |

For another business feature, keep its model/controller and other feature-specific PHP together, add a migration, register explicit Laravel routes, add permission slugs to the catalog and gates, and enforce each action server-side. Add a navigation item and an Inertia page only for authorized users, but do not treat frontend visibility as authorization. Follow the repository's existing RBAC, validation, activity logging and testing conventions. There is no plugin loader or automatic route/permission discovery.

## Installation and operation

Install PHP dependencies with Composer, install frontend dependencies with the repository's package manager, build assets, and run `php artisan migrate --force` as part of the deployment process. The finance migration creates its permissions and grants them to the installation owner; other roles need explicit grants through RBAC. `php artisan permissions:sync` synchronizes catalog entries but does not grant permissions to ordinary roles. The Docker image needs GD and ZIP for spreadsheet generation. Deployments outside Docker need the PHP extensions required by Composer. Never migrate or deploy automatically without authorization.

## Data and reporting

Amounts are stored as positive integer minor units (two decimal places); entry type determines income or expense. **Currency is not stored on entries**, and no exchange rates or currency conversion are applied: operators must use a single agreed currency for the entire ledger. User display currency settings do not change the ledger or reports. There is no double-entry accounting, tax, attachments, reversals, approval flow or audit-grade immutable ledger. Dates are calendar dates; weekly reports use Monday through Sunday, monthly and yearly reports use calendar boundaries.

The page shows totals and a two-bar comparison for the selected period, with entries paginated. PDF and XLSX exports cover the selected period and are limited to 10,000 entries; each export's totals are calculated from its retrieved rows. The XLSX contains Entries and Summary sheets; user-controlled text is written as string cells, not formulas. Reports and exports use private, no-store cache headers. Finance changes generate attributable activity records, including changed values; protect activity-log storage and access accordingly. Activity details require both `audit.view` and `finance.view` in the activity UI (or `audit.export` and `finance.view` for exports). Audit viewers without finance access can still see event metadata, including category and subject ID, but not finance field values. Updates and deletes lock and reload the current row before writing audit records. This serializes writes on PostgreSQL but does not detect conflicting user edits: the last submitted update wins. Deleting an entry removes it from future reports; activity records are not a substitute for a dedicated accounting audit trail.
