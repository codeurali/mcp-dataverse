---
title: Getting Started
description: Quick start guide for MCP Dataverse — install, configure, and connect in under 2 minutes.
---

# Getting Started

MCP Dataverse is an MCP server that gives an AI agent <!--sync:tools-->163<!--/sync--> tools for Microsoft Dataverse. This page takes you from nothing to a first answer about your own data in three steps, then covers configuration, HTTP mode and diagnostics.

## Prerequisites

- **Node.js 20 or later**
- A **Dataverse environment URL** (for example `https://yourorg.crm.dynamics.com`) and a work account that can sign in to it
- An MCP-compatible client (VS Code with Copilot, Claude Desktop, Claude Code, Cursor, Windsurf and others)

Try it on a sandbox environment first, and consider [read-only mode](/security) until you know what you want the agent to change.

## Quickstart in three steps

### 1. Install

```bash
npx mcp-dataverse install
```

The wizard asks:

1. Whether to run locally (stdio) or as a hosted HTTP server
2. Your Dataverse environment URL, which it saves to `~/.mcp-dataverse/config.json`
3. The authentication mode: device code (interactive) or client credentials. Managed identity is available through the hosted option
4. It then registers the server in VS Code (`code --add-mcp`) when the `code` command is on your path

Other clients are configured by hand. This entry works in any client that takes an `mcpServers` block (see the [multi-client setup](/multi-client-setup/) for each client's file and format):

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

With **device code**, the wizard signs you in right away: it shows a Microsoft sign-in URL and a code (and copies the code to your clipboard). Open `https://microsoft.com/devicelogin`, paste the code and sign in with your work account. The token is cached encrypted in `~/.mcp-dataverse/` and renewed silently.

If you configured the server by hand instead, the **first tool call** returns a message with the same URL and code. Sign in, then ask again. You can also sign in ahead of time:

```bash
npx -p mcp-dataverse mcp-dataverse-auth https://yourorg.crm.dynamics.com
```

For unattended use (CI, containers, Azure hosting) pick client credentials or a managed identity: see [authentication](/authentication).

### 3. Ask something

Restart your client so it loads the server, open the agent chat and try:

- "Who am I in Dataverse?" (calls `dataverse_whoami`; it confirms the identity, organization and environment)
- "List my custom tables."
- "Show the columns of the contact table, then give me the five most recently created contacts."

If nothing appears or a call fails, run the built-in check:

```bash
npx mcp-dataverse doctor
```

It validates your configuration, the environment URL, the sign-in and a `WhoAmI` call, and prints what failed. See [diagnostics](#diagnostics).

## Configuration Options

| Option             | Type   | Default | Description                                               |
| ------------------ | ------ | ------- | --------------------------------------------------------- |
| `environmentUrl`   | string | —       | Your Dataverse org URL (must be `https://*.dynamics.com`) |
| `requestTimeoutMs` | number | `30000` | HTTP request timeout in milliseconds                      |
| `maxRetries`       | number | `3`     | Retry count on transient errors (0–10)                    |
| `readOnly`         | boolean | `false` | Expose only read-only tools and refuse every write |
| `authMethod`       | string  | `device-code` | `device-code`, `client-credentials` or `managed-identity` |
| `maxConcurrentRequests` | number | `50` | Maximum in-flight Dataverse requests (1–1000) |

## Environment Variables

All config values can be set via environment variables (useful for MCP client `env` blocks):

| Variable             | Maps to                             |
| -------------------- | ----------------------------------- |
| `DATAVERSE_ENV_URL`  | `environmentUrl`                    |
| `REQUEST_TIMEOUT_MS` | `requestTimeoutMs`                  |
| `MAX_RETRIES`        | `maxRetries`                        |
| `MCP_READ_ONLY`      | `readOnly` (`true` to enable)       |
| `MCP_REQUIRE_CONFIRMATION` | `requireConfirmation` (`true` to enable) |
| `MCP_TOOLSET`        | `toolset` (comma list of profiles: `all`, `core`, `data`, `schema`, `admin`, `bulk`, `apps`, or `customer` alone) |
| `MCP_CUSTOMER_SCOPE` | `customerScope` (JSON text; required with `customer`, see [Customer-safe deployment](/customer-safe-deployment)) |
| `MCP_MAX_CONCURRENT_REQUESTS` | `maxConcurrentRequests`    |
| `AUTH_METHOD`        | `authMethod`                        |
| `MCP_CONFIG_PATH`    | Path to a custom `config.json` file |

**Priority**: environment variables > `MCP_CONFIG_PATH` > `~/.mcp-dataverse/config.json` > `./config.json`.

## Authentication

Three methods are supported — choose based on where the server runs:

→ [Authentication overview & setup guide](/authentication)

Device code is the default for local use. The sign-in is described in the [quickstart](#_2-sign-in); tokens are cached encrypted (AES-256-GCM) and renewed silently while the refresh token stays valid (about 90 days of inactivity).

## Running the Server

### Stdio transport (default)

Used by VS Code, Claude Desktop, Cursor, and most MCP clients:

```bash
npx mcp-dataverse
```

### HTTP transport

For clients that connect over HTTP (or for shared/remote access):

```bash
npx mcp-dataverse --transport http --port 3001
```

The MCP endpoint is available at `http://localhost:3001/mcp`.

## HTTP Transport

The server can run in HTTP mode instead of stdio, which enables multi-client connections and browser-based access.

### Starting the HTTP server

Set the `MCP_TRANSPORT` environment variable to `http`:

```bash
MCP_TRANSPORT=http MCP_HTTP_PORT=3000 npx mcp-dataverse
```

Or pass the equivalent flags: `npx mcp-dataverse --transport http --port 3000`. Transport and port are not `config.json` keys.

### Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `MCP_HTTP_PORT` | `3000` | Port to listen on |
| `MCP_HTTP_JSON_RESPONSE` | `true` | Enable JSON response mode (vs SSE streaming) |
| `MCP_HTTP_SECRET` | *(none)* | Bearer token for authentication. If set, all `/mcp` requests must include `Authorization: Bearer <token>` |
| `BEARER_TOKEN` | *(none)* | Deprecated alias for `MCP_HTTP_SECRET`. Use `MCP_HTTP_SECRET` in new setups. |
| `MCP_HTTP_CORS_ORIGIN` | `*` | Allowed CORS origin. Set to your app origin (e.g. `http://localhost:5173`) when auth is enabled to restrict browser access. |

### Authentication

When `MCP_HTTP_SECRET` is set, every request to `/mcp` must include:
```
Authorization: Bearer your-secret-token
```

### Health check

```
GET /health
```
Returns `{"status":"ok","version":"...","tools":<count>}`. No authentication required.

### Multi-client support

Each client gets a dedicated MCP session identified by `mcp-session-id`. Sessions are automatically cleaned up on disconnect.

## Diagnostics

Run the built-in health check to verify your configuration and connectivity:

```bash
npx mcp-dataverse doctor
```

This checks:

- Configuration file validity
- Dataverse environment reachability
- Authentication token status
- API connectivity (WhoAmI)

Each check prints a pass or fail line, and the command exits non-zero when one fails.

## Performance Tip

MCP Dataverse ships **<!--sync:tools-->163<!--/sync--> tools** to cover the Dataverse API surface. Most AI models perform best with fewer tools loaded in context.

> **Recommendation:** In VS Code, open the Chat panel and deselect the tools you don't need for your current task. This reduces noise and helps the agent pick the right tool faster.
>
> You can also call `dataverse_suggest_tools` with a short description of what you want to do — it returns only the relevant tools.

## Next Steps

- [Multi-client setup](/multi-client-setup/) — configure VS Code, Claude Desktop, Cursor, and more
- [Querying data](/use-cases/querying-data) — OData, FetchXML, search
- [Inspecting schema](/use-cases/inspecting-schema) — tables, columns, relationships
- [Managing records](/use-cases/managing-records) — CRUD, batch, associations
- [Solutions and customizations](/use-cases/solutions-and-customizations)
- [Security and guardrails](/security) — read-only mode, hosted deployments
- [What's new in 0.8.0](/whats-new) and [how it compares with Microsoft's server](/compare)
- [Delta sync](/use-cases/delta-sync) — change tracking for incremental sync
