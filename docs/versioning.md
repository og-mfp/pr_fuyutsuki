# Project versioning

The root `VERSION` file is the project version source. Versions follow Semantic Versioning (`MAJOR.MINOR.PATCH`):

- Patch for backward-compatible fixes.
- Minor for backward-compatible features.
- Major for breaking changes.

Before a release, update `VERSION`, commit the change, and create a matching Git tag (for example, `v0.1.0`). Laravel's config cache captures the value when configuration is cached, so rebuild it after changing the version.
