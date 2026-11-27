# Dashboard widgets

The dashboard stores an ordered list of widget IDs and selected sizes per user. The existing account and administration widgets are the default; users can search available templates, add, remove, reorder, and choose 3×4 or 6×2 sizes for widgets. The default size is 3×4. A saved empty dashboard remains empty. Widgets that become unavailable are hidden and retained in the saved layout, including their sizes, so they can reappear when available again. Run the database migrations when deploying the size support.

## Adding a feature widget

1. In the feature's Laravel service provider, register a unique, stable lowercase ID with `App\Dashboard\WidgetRegistry::register($id, $label, $description, $authorize, $data)`. The authorization closure receives the current `App\Models\User` and must enforce feature permissions on the server. The optional data closure receives the user and returns serializable data authorized for that user. Use a feature-prefixed ID to avoid collisions.
2. Add a trusted Svelte component at `resources/js/components/features/<feature>/dashboard-widgets/<id>.svelte`. The filename must exactly match the server ID. The component receives a `data: unknown` prop and must validate or narrow its shape. Data is null while a newly added widget is being previewed before saving; render an appropriate placeholder. Components are bundled at build time; rebuild frontend assets after adding one. Duplicate component IDs fail during frontend initialization.
3. Register feature permissions through the existing permission catalog and synchronization workflow described in `docs/rbac.md`. Protect all feature endpoints independently; dashboard authorization does not replace endpoint authorization.

Only selected and authorized widgets have their data callbacks evaluated. Authorized but unselected widgets expose metadata to the editor, not widget data. Do not return secrets, executable code, HTML to be rendered unsafely, or component paths from the server. An unavailable component displays an unsupported-widget message.

This is a code extension point, not a plugin installation or runtime plugin loader. Developers must integrate their feature provider and frontend component with the application deployment.

## Working example: demo overview

The app includes a deliberately fictional widget, `demo.overview`, as a complete example. On the dashboard, choose **Edit dashboard**, add **Demo overview**, and save. The widget shows a graph of sample completed and pending counts; it does not read business records. Remove it from the layout whenever it is not wanted. It is not added to users' default layouts.

| Part                | Example                                                                                | Purpose                                                                                |
| ------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Server registration | `app/Providers/DemoDashboardServiceProvider.php`                                       | Registers the ID, label, description, authorization and sample data callbacks.         |
| Provider activation | `bootstrap/providers.php`                                                              | Enables the example provider after `AppServiceProvider` registers the widget registry. |
| Frontend            | `resources/js/components/features/demo/dashboard-widgets/demo.overview.svelte`         | Narrows the unknown data and renders a placeholder before the widget is saved.         |
| Tests               | `tests/Feature/DashboardEditorTest.php`, `tests/Browser/dashboard-demo-widget.spec.ts` | Check registration, selected data, editing and persistence.                            |

## Step-by-step integration

1. Pick an ID such as `sales.overview`. IDs must start with a lowercase letter and contain only lowercase letters, digits, `.`, `_` or `-`, up to 100 characters. They must be unique across all widgets and remain stable across upgrades because saved layouts refer to the ID.
2. In a feature service provider's `boot(WidgetRegistry $widgets)` method, register the ID and metadata. The example provider shows the complete callable signatures. For a restricted feature, use an authorization callback such as `fn (User $user): bool => $user->hasPermission('sales.view')`, after defining and syncing that permission. The data callback must independently return only records that user is entitled to see; a broad widget permission alone may not cover record-level access.
3. Enable the provider in `bootstrap/providers.php` for an application-owned feature, or register it through the future plugin integration once one exists. Do not register the same widget twice.
4. Create `resources/js/components/features/sales/dashboard-widgets/sales.overview.svelte`. Its basename must match the server ID. Accept `let { data }: { data: unknown } = $props();`, narrow the shape before using it, and handle `null`: unselected widgets do not load data, so the newly added preview receives null until saved. Use ordinary Svelte escaping; never render untrusted HTML.
5. Run `php artisan test tests/Feature/DashboardEditorTest.php`, add tests for your widget's own permissions and data isolation, and run `npm run check` and `npm run build`. Verify in a browser that the widget can be added, saved, reloaded, removed, and that users without permission cannot retrieve its data.

When a widget is temporarily removed or a user loses authorization, it is hidden but its ID remains in the saved layout; it can return when restored. Widget data is not stored in the layout. If removing the demo from the application, remove its provider registration and component together; previously saved IDs are retained as unavailable.
