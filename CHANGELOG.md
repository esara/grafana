# Changelog

## 1.0.0 (2025-04-01)

Initial release.

## 1.0.1 (2025-04-10)

Fixes for the Grafana plugin.
Grafana plugin publishing token.

## 1.0.2 (Unreleased)

ClientId/Secret authentication

## Unreleased

Issue-first update, in line with the current Causely UI:

- The "Root Cause" panel is now **Causely - Issues** (same panel id, so existing dashboards keep working). It shows urgent issues, all active issues, or an overview with urgent and non-urgent counts. Each issue shows its primary diagnosis, signals and degraded services. Saved "Urgent Root Cause" and "Headlines" panels are migrated to the urgent and overview modes.
- Links open the current Causely pages: issues, diagnoses and topology.
- "Root cause" is now "diagnosis" and "symptom" is now "signal" throughout.
- The legacy `headlines` and root-cause list queries are no longer used.
