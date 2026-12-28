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

Service panels, issue-first:

- The service panel shows the active **issues** a service is part of (on the service, on its workloads, or caused by another service) instead of a list of diagnoses, with the same title, urgency and Active/Inactive Diagnosis wording as the Causely UI, each linking to the issue. A health line says whether there is an active diagnosis, only active signals, or nothing.
- The Service Health Summary panel shows the number of urgent and non-urgent active issues next to its service health counts. The per-card "Caused by N diagnoses" line is gone: it only worked for the Critical card.
- Panel options keep their saved values; the service panel's modes are now labelled "Single service" and "Unhealthy services".
- The legacy `entityRelatedDefects` and `defectCounts` queries are no longer used.

Grafana-native integration:

- **Dashboard variables set the scope.** The Issues panel and the service panel's "Unhealthy services" mode take scope types from dashboard variables, such as `$namespace`, narrowing the saved Causely scope. "All" or an empty variable adds no filter. Existing dashboards are unchanged.
- **New Causely data source.** Returns issues as a table and as annotations, so issue start and end times show on your existing charts. Queries can filter by active or historical, by urgency, and by a scope set from dashboard variables.
- **New Issues page** replaces the template's leftover placeholder: the active issues across your environment, with a link to Causely. It shows in the Grafana navigation.
