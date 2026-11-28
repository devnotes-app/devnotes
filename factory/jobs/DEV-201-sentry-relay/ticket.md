# DEV-201: Relay Sentry issue webhooks to GitHub
Reporter: Rizwan

Sentry can call a webhook when it sees a new issue, but it can't send a GitHub token. Add a route that checks Sentry's signature and turns "issue created" into a repository_dispatch (prod-error) on devnotes-app/devnotes, for the triage workflow.
