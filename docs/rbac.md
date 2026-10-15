# Authorization in Fuyutsuki

Fortify handles login, registration, password reset, email verification, two-factor authentication, passkeys, and sessions. It does not decide administrative access. Laravel Gates and Policies do that using the native `users`, `groups`, `permissions`, `group_user`, and `group_permission` tables. Users may belong to several groups; group permissions combine for authorization.

Permissions are code-owned capabilities named `resource.action`. Define a new module in `config/permissions.php`, for example:

```php
'projects' => ['projects.view', 'projects.create', 'projects.update', 'projects.delete'],
```

Run `php artisan permissions:sync` after deployment. The command inserts and updates definitions, and reports stale rows without deleting them. Run `php artisan db:seed --class=RbacSeeder` to ensure the Super Administrator group has all current catalog permissions. The first-time setup creates the first Super Administrator; the seeder does not create accounts or credentials.

Create `App\Policies\ProjectPolicy` with methods such as:

```php
public function update(User $user, Project $project): bool
{
    return $user->hasPermission('projects.update');
}
```

Use `Gate::authorize('update', $project)` in the controller. For capabilities outside a model policy, define a Gate in `AppServiceProvider`, as `access-admin` does. Place admin routes behind `auth`, `verified`, and `can:access-admin`; still authorize each controller action with its policy. The `admin.access` capability opens the area, while each resource permission controls its own action.

In Svelte, use `can(page.props.auth.user.permissions, 'projects.create')` from `resources/js/lib/can.ts` to show an action. This only controls display; the Laravel endpoint must authorize the request. An administrative module needs a catalog entry, policy, authorized routes and controller, and a permission-aware navigation link.

The native migration preserves previous Spatie tables for audit and rollback. It copies all role memberships. Roles with the old `manage access` permission receive the application catalog; direct grants become membership in a `legacy-direct-admin` group. Legacy custom permission names have no automatic mapping to code-owned capabilities and remain in the preserved tables. Review them before deployment if the installation used custom permissions.

Default groups: `super-admin` (Super Administrator, all catalog permissions), `admin` (Administrator, user management, ordinary group management, and permission assignment limited to capabilities it holds), and `std-user` (Std User, no administrative permissions). Registration and administrative creation without explicit groups assign Std User. Only Super Administrators can modify Super Administrator accounts or privileged groups. Super Administrator retains every active permission. Audit logs, critical security settings, and installation controls have no RBAC endpoints in this application.
