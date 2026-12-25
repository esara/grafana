# Causely Grafana Plugin

**Causely** delivers instant value — no complex setup required. It shifts your teams from reactive firefighting to proactive control. Instead of drowning in alerts, Causely tells you what matters: which failures are happening, why they’re happening, and how to fix them — all inside Grafana.

## What is Causely 

Causely is a [Causal AI platform][1] that supercharges your observability stack by using built-in intelligence to analyze your telemetry data and diagnose what is causing issues in real time. It enables self-managed, resilient applications by combining observability with automated decision-making.

Use Causely to:

- **Ensure Continuous Reliability**: Automatically meet KPIs, SLAs, SLOs, and SLIs by detecting and resolving reliability issues before users are impacted.
- **Improve Operational Efficiency**: Reduce MTTR and alert fatigue. Eliminate hours of manual troubleshooting and correlation work.
- **Accelerate Feature Delivery**: Confidently ship new services by understanding the impact of every change across your environment.

 The **Causely Grafana Plugin** brings this reasoning directly into Grafana dashboards — showing active issues, the diagnosis behind each one, degraded services, and SLO risks in context. It works by analyzing OpenTelemetry (OTEL) traces and metrics from your environment.

## Requirements
An active Causely subscription.  You can sign up for a free trial [here][3].

## Install the Plugin on Grafana Cloud

**Prerequisite:**
- Grafana Cloud account (including the free tier)
- Causely credentials (either clientId/secret or username/password)

**Steps:**
1. In Grafana Cloud, go to **Administration** > **Plugins and data** > **Plugins** in the side navigation menu.
2. Search for the **Causely** plugin and click to open the plugin page.
3. Navigate to the **Configuration** tab
4. Enter a valid **Causely clientId/secret** or **Causely username/password**.
5. Click **Save Causely Credentials**.

## Install the Plugin Directly

Use the `GF_INSTALL_PLUGINS` environment variable when running Grafana:

```sh
GF_INSTALL_PLUGINS=esara-causely-app
```

or alternatively install using the Grafana CLI:

```sh
grafana cli plugins install esara-causely-app
```

## What You Get
With Causely + Grafana, you can:
- See the **active issues** affecting your services, split into urgent and non-urgent, for any Causely scope
- Understand **why** each issue is happening from its **primary diagnosis**, with the signals and degraded services behind it
- Detect **SLOs at risk**, before they’re violated
- Get **remediation guidance** and jump straight to the issue or diagnosis in Causely — all from your Grafana dashboards
- Send Causely issue notifications to **Grafana Alertmanager**, enriching your existing incident response workflows

### Pages
- **Issues**: the active issues across your environment, with a link to the full list in Causely. It appears in the Grafana navigation once the app is enabled.

### Panels
- **Causely - Issues**: urgent issues, all active issues, or an overview with urgent and non-urgent counts. Expand an issue to see its primary diagnosis and remediation.
- **Causely - Service Panel**: a single service, or the unhealthy services. Each service shows its health, the active issues it is part of (on it, on its workloads, or caused by other services), its signals and its SLOs.
- **Causely - Service Health Summary Panel**: service counts by health, plus the number of urgent and non-urgent active issues.

All of this is powered by Causely’s real-time reasoning engine, and enabled within minutes via [Grafana Beyla][6] — an eBPF-based auto-instrumentation agent that connects to your Kubernetes workloads with zero code changes.

### Dashboard variables
The Issues panel and the service panel's "Unhealthy services" mode can take their scope from dashboard variables. In the panel options, under "Dashboard variables", pick a scope type (for example Kubernetes namespace) and a variable such as `$namespace`. A dashboard with a namespace variable then shows that namespace's issues, and the choice in the Causely scope setting is narrowed by it. A variable set to "All", or one that is empty, adds no filter.

### Data source and annotations
The **Causely** data source returns issues as a table and as annotations. Add it from Connections, then:
- **Annotations:** in dashboard settings, add an annotation query that uses the Causely data source. Each issue shows on your latency and error charts as a region from when it started to when it ended, or to the end of the time range while it is still active. Pick Active, Historical or both, and urgent or non-urgent issues.
- **Tables:** use it as a panel query for a list of issues with their urgency, state, entity and a link to the issue in Causely.
- **Scope:** limit a query to a scope with dashboard variables, in the same way as for the panels.

## Need Help 
- Access the Causely documentation at [Causely documentation][2]
- Contact us at support@causely.ai

Additional helpful links and articles:
- [Request a demo][3] to experience automated root cause analysis with Causely first-hand
- [Read the blog][4]: DevOps may have cheated death, but do we all need to work for the king of the underworld?
- [Watch the video][5]: Causely for asynchronous communication

[1]: https://www.causely.ai
[2]: https://docs.causely.ai/getting-started/overview/
[3]: https://www.causely.ai/try
[4]: https://www.causely.ai/blog/devops-may-have-cheated-death-but-do-we-all-need-to-work-for-the-king-of-the-underworld/
[5]: https://www.causely.ai/blog/causely-for-asynchronous-communication
[6]: https://github.com/grafana/beyla
