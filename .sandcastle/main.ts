import { run, claudeCode } from "@ai-hero/sandcastle";
import { docker } from "@ai-hero/sandcastle/sandboxes/docker";

// The devnotes factory, AFK: one issue per iteration, in Docker.
await run({
  name: "factory",
  sandbox: docker(),
  agent: claudeCode("claude-opus-4-8"),
  promptFile: "./.sandcastle/prompt.md",
  maxIterations: 3,
  branchStrategy: { type: "merge-to-head" },
  // node_modules from Windows won't load in Linux: install inside.
  hooks: {
    sandbox: {
      onSandboxReady: [
        { command: "npm ci" },
        { command: "npx playwright install chromium" },
      ],
    },
  },
});
