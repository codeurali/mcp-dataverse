---
title: Getting Started
description: Install MCP Dataverse, sign in, and ask your agent a first question about your own data.
---

# Getting Started

## Prerequisites

- **Node.js 20 or later**
- A **Dataverse environment URL** (for example `https://yourorg.crm.dynamics.com`) and a work account that can sign in to it
- An MCP client: VS Code with Copilot, Claude Desktop, Claude Code, Cursor, Windsurf or another

Start on a sandbox. Turn on [read-only mode](/security) until you know what you want the agent to change.

## Quickstart

### 1. Install

```bash
npx mcp-dataverse install
```

The wizard asks where the server will run, your environment URL and how to sign in. It saves them to `~/.mcp-dataverse/config.json` and registers the server in VS Code when the `code` command is on your path.

For any other client, add this entry yourself. [Multi-client setup](/multi-client-setup/) has each client's file and format.

```json
{
  "mcpServers": {
    "dataverse": {
      "command": "npx",
      "args": ["-y", "mcp-dataverse"],
      "env": { "DATAVERSE_ENV_URL": "https://yourorg.crm.dynamics.com" }
    }
  }
}
```

### 2. Sign in

With device code, the wizard shows a Microsoft URL and a code, and copies the code to your clipboard. Open `https://microsoft.com/devicelogin`, paste the code and sign in. The token is cached encrypted and renewed silently.

If you added the server by hand, your **first tool call** returns the same URL and code. Sign in, then ask again. You can also sign in ahead of time:

```bash
npx -p mcp-dataverse mcp-dataverse-auth https://yourorg.crm.dynamics.com
```

For CI, containers or Azure hosting, use client credentials or a managed identity: see [authentication](/authentication/).

### 3. Ask something

Restart your client, open the agent chat and try:

- "Who am I in Dataverse?"
- "List my custom tables."
- "Show the columns of the contact table, then give me the five newest contacts."

If a call fails, run [`doctor`](#diagnostics).

## What your agent sees

Six tools, not the whole list. It searches with `dataverse_find_tools`, then runs what it found through `dataverse_call_read`, `dataverse_call_write` or `dataverse_call_delete`. `dataverse_run_script` runs several steps in one call, and `dataverse_open_app` opens a screen in clients that show MCP Apps.

If your client or your scripts expect every tool by name, set `MCP_TOOLSET=all`.

## Deleting takes two steps

`dataverse_call_delete` first deletes nothing. It answers with the exact list of what would go and a `planToken`. The agent shows you the list and, after your yes, sends the token back. A client with elicitation asks you itself and does both in one call. Without elicitation, the server can only prove the list reached the agent, not that you read it: see [Security](/security#what-is-not-protected).

## Configuration options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `environmentUrl` | string | none | Your Dataverse URL (must be `https://*.dynamics.com`) |
| `authMethod` | string | `device-code` | `device-code`, `client-credentials` or `managed-identity` |
| `readOnly` | boolean | `false` | Expose only read-only tools and refuse every write |
| `deleteValidation` | string | `on` | Deletions through `dataverse_call_delete` are announced and need your yes; `off` deletes at once |
| `requestTimeoutMs` | number | `30000` | Request timeout in milliseconds |
| `maxRetries` | number | `3` | Retries on transient errors (0–10) |
| `maxConcurrentRequests` | number | `50` | Most requests in flight to Dataverse (1–1000) |

## Environment variables

Use these in your client's `env` block.

| Variable | What it sets |
| --- | --- |
| `DATAVERSE_ENV_URL` | `environmentUrl` |
| `AUTH_METHOD` | `authMethod` |
| `MCP_READ_ONLY` | `readOnly` (`true` to enable) |
| `MCP_DELETE_VALIDATION` | `deleteValidation` (`on` by default, `off` for unattended use) |
| `MCP_MAX_PLAN_ITEMS` | Most items one deletion may list (default 200) |
| `MCP_REQUIRE_CONFIRMATION` | `requireConfirmation` (`true` to enable) |
| `REQUEST_TIMEOUT_MS` | `requestTimeoutMs` |
| `MAX_RETRIES` | `maxRetries` |
| `MCP_MAX_CONCURRENT_REQUESTS` | `maxConcurrentRequests` |
| `MCP_TOOLSET` | Which tools are listed: empty for the six front tools, `all`, a comma list of `core`, `data`, `schema`, `admin`, `bulk`, `apps`, or `customer` alone |
| `MCP_CUSTOMER_SCOPE` | JSON text, required with `customer`: see [Customer-safe deployment](/customer-safe-deployment) |
| `MCP_CODE_MODE` | What a script may do: `read`, `write` (default) or `delete` |
| `MCP_CODE_MAX_WRITES` | Most write calls in one script (default 200) |
| `MCP_MAX_OUTPUT_CHARS` | Where a large result is cut (default 80000 characters) |
| `MCP_CONFIG_PATH` | Path to your own `config.json` |

Order of priority: environment variables, then `MCP_CONFIG_PATH`, `~/.mcp-dataverse/config.json`, `./config.json`.

## HTTP transport

Clients start the server over stdio by default. To serve several clients, run it over HTTP:

```bash
npx mcp-dataverse --transport http --port 3000
```

The endpoint is `http://localhost:3000/mcp`. `MCP_TRANSPORT=http` and `MCP_HTTP_PORT` do the same as the flags.

It listens on this machine only. To open it to a network, set `MCP_HTTP_HOST` and a secret, and read [Security](/security) first.

| Variable | Default | Description |
| --- | --- | --- |
| `MCP_HTTP_PORT` | `3000` | Port |
| `MCP_HTTP_HOST` | `127.0.0.1` | Listen address. Anything else needs authentication, or `MCP_HTTP_ALLOW_UNAUTHENTICATED=true` |
| `MCP_HTTP_SECRET` | none | If set, every `/mcp` request needs `Authorization: Bearer <secret>`. Not checked when the Entra ID variables are set |
| `BEARER_TOKEN` | none | Old name of `MCP_HTTP_SECRET` |
| `MCP_HTTP_CORS_ORIGIN` | none | The one browser origin allowed (`*` is ignored). Loopback origins need no setting |
| `MCP_HTTP_JSON_RESPONSE` | `true` | JSON responses; `false` streams with SSE |

`GET /health` answers `{"status":"ok","version":"...","tools":<count>}` without authentication. Each client gets its own session, identified by `mcp-session-id`.

## Diagnostics

```bash
npx mcp-dataverse doctor
```

It checks the configuration, that the environment answers, the sign-in and a `WhoAmI` call. It prints a line per check and exits non-zero when one fails.

## Next steps

- [Multi-client setup](/multi-client-setup/)
- [Querying data](/use-cases/querying-data)
- [Inspecting schema](/use-cases/inspecting-schema)
- [Managing records](/use-cases/managing-records)
- [Solutions and customizations](/use-cases/solutions-and-customizations)
- [Delta sync](/use-cases/delta-sync)
- [Security and guardrails](/security)
- [What's new in 0.9.5](/whats-new)
