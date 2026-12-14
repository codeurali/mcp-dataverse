# MCP Dataverse

<div align="center">

<img src="assets/logo.webp" alt="MCP Dataverse" width="180" />

**An MCP server for Microsoft Dataverse.**

163 tools · 4 resources · 5 guided workflows · Three auth modes

[![npm](https://img.shields.io/npm/v/mcp-dataverse)](https://www.npmjs.com/package/mcp-dataverse)
[![npm downloads](https://img.shields.io/npm/dm/mcp-dataverse)](https://www.npmjs.com/package/mcp-dataverse)
[![CI](https://github.com/codeurali/mcp-dataverse/actions/workflows/ci.yml/badge.svg)](https://github.com/codeurali/mcp-dataverse/actions/workflows/ci.yml)
[![Node 20+](https://img.shields.io/badge/Node.js-20%2B-green)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

**[Full documentation](https://codeurali.github.io/mcp-dataverse)**

</div>

---

<div align="center">
<video src="assets/demo.mp4" controls poster="assets/demo-thumbnail.jpg" width="800">
  <a href="assets/demo.mp4"><img src="assets/demo-thumbnail.jpg" alt="Watch MCP Dataverse in action: 60 second demo" width="800" /></a>
</video>
</div>

---

## Why MCP Dataverse?

AI agents hallucinate schema, guess column names, and build broken OData queries. This server gives them access to the real data model of your Dataverse environment (tables, columns, relationships, option sets) and the operations to work with it, through the [Model Context Protocol](https://modelcontextprotocol.io).

- **Breadth.** OData and FetchXML queries, batch requests of up to 1,000 operations, bulk create, update, upsert and delete, solution export and import, audit logs, plugin and workflow traces, security roles, record sharing, record merge, impersonation and delta sync.
- **Three auth modes.** Device code (local), client credentials (CI/CD), managed identity (Azure-hosted). Dataverse security roles decide what is allowed; the server adds no privilege.
- **Guardrails you can switch on.** Read-only mode (`MCP_READ_ONLY=true`) exposes only the <!--sync:readOnly-->105<!--/sync--> read-only tools and refuses every write. Every tool declares read-only or destructive hints, <!--sync:confirm-->14<!--/sync--> tools require an explicit `confirm: true`, and a hosted server can refuse to start without inbound authentication (`MCP_HTTP_REQUIRE_AUTH=true`). See [Security and guardrails](https://codeurali.github.io/mcp-dataverse/security) for what is and is not protected.
- **Structured results.** Every core tool returns `{summary, data, suggestions}` as both text and MCP `structuredContent`, so an agent can chain calls without parsing prose.
- **29 interactive MCP Apps.** Table browser, FetchXML workbench, plugin trace viewer, schema explorer, RBAC inspector, Action Review and 23 more (checks, previews and guided forms), for clients that render MCP Apps.
- **Works with MCP clients over stdio or Streamable HTTP.** Setup guides for VS Code, Claude Desktop, Claude Code, Cursor, Windsurf, Gemini CLI and Codex CLI.
- **Encrypted token cache.** AES-256-GCM with a per-install salted key, kept out of tool output.

Microsoft publishes its own Dataverse MCP server too. The two overlap on records and tables and differ on the rest; [the comparison](https://codeurali.github.io/mcp-dataverse/compare) lists where each one is the better choice, with sources.

---

## Quickstart

You need Node.js 20 or later, a Dataverse environment URL (for example `https://yourorg.crm.dynamics.com`) and a work account that can sign in to it. Try it on a sandbox environment first.

**1. Install.**

```bash
npx mcp-dataverse install
```

The wizard asks for your environment URL and sign-in mode, writes `~/.mcp-dataverse/config.json` and registers the server in VS Code. For any other client, add this entry to its MCP configuration (see [Multi-Client Setup](https://codeurali.github.io/mcp-dataverse/multi-client-setup) for each client's file):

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

**2. Sign in.** With device code, the wizard shows a Microsoft sign-in URL and a code (it also copies the code to the clipboard): open `https://microsoft.com/devicelogin`, paste the code, sign in. The token is cached encrypted and renewed silently. If you configured the client by hand, your first tool call returns the same URL and code instead; sign in, then ask again. For unattended use, see client credentials and managed identity below.

**3. Ask.** Restart your client and try "Who am I in Dataverse?" (it calls `dataverse_whoami`), then "List my custom tables". If something is off, `npx mcp-dataverse doctor` checks your configuration, sign-in and connectivity.

> To look before you write, add `"MCP_READ_ONLY": "true"` to the `env` block: the agent can then read and investigate but not change anything.

> To send the agent fewer tool definitions (fewer tokens per request), set `MCP_TOOLSET` (or `toolset` in `config.json`) to a comma list of profiles: `all` (default), `core` (about 20 everyday tools), `data`, `schema`, `admin`, `bulk`, `apps`, or `customer` on its own (see [Environment variables](#environment-variables)). Discovery tools (`dataverse_suggest_tools`, the guides, `dataverse_whoami`, table lookup) are always included and say how to widen the set; profiles combine with read-only mode. Table metadata is cached for 10 minutes (`MCP_METADATA_CACHE_TTL_MS`, `0` turns it off).

## Update

```bash
npx mcp-dataverse update
```

No re-config required: it checks your existing setup and shows what changed. `npx` fetches the latest version on each run, so restarting your MCP client is enough to get new tools.

---

## Authentication

Three modes, chosen by where the server runs:

| Mode                      | When to use                                                                                       |
| :------------------------ | :------------------------------------------------------------------------------------------------ |
| **Device Code** (default) | Local development: interactive Microsoft login, token cached on disk                              |
| **Client Credentials**    | Unattended: CI/CD, Docker, Azure services. `authMethod: "client-credentials"` + app registration  |
| **Managed Identity**      | Azure-hosted (App Service, Container Apps): no secrets, `authMethod: "managed-identity"`          |

For client credentials and managed identity setup, see the [Authentication docs](https://codeurali.github.io/mcp-dataverse/authentication).

---

## Environment variables

Every setting of `config.json` can also be set in the `env` block of your MCP client. The ones that change what the server exposes or how it behaves:

| Variable | Effect |
| :------- | :----- |
| `DATAVERSE_ENV_URL` | The environment to connect to, for example `https://yourorg.crm.dynamics.com`. |
| `AUTH_METHOD` | `device-code` (default), `client-credentials` or `managed-identity`. |
| `MCP_READ_ONLY` | `true` exposes only the read-only tools and refuses every write. |
| `MCP_REQUIRE_CONFIRMATION` | `true` makes destructive tools require a single-use confirmation token. |
| `MCP_TOOLSET` | Comma list of profiles (`all`, `core`, `data`, `schema`, `admin`, `bulk`, `apps`), or `customer` alone for a customer-safe server. |
| `MCP_CUSTOMER_SCOPE` | JSON text describing which tables, which records ("mine") and which columns a customer may see and change. Required when `MCP_TOOLSET=customer`. |
| `MCP_METADATA_CACHE_TTL_MS` | Table-metadata cache lifetime in milliseconds (`0` turns it off). |
| `MCP_MAX_CONCURRENT_REQUESTS` | Maximum in-flight Dataverse requests. |

`MCP_TOOLSET=customer` exposes only five tools (`dataverse_whoami` and four customer-space tools) and one MCP App, and it cannot be combined with another profile. A minimal scope:

```json
{
  "contactId": "6f1c2a3e-8d4b-4f2a-9a57-3b0c1d2e4f60",
  "tables": {
    "incident": {
      "label": "Support requests",
      "contactColumns": ["customerid"],
      "readable": ["title", "ticketnumber", "description"],
      "editable": ["description"]
    }
  }
}
```

The scope filters every query to the customer's own records, but **the Dataverse security role of the identity remains the real boundary**: give the server's identity a minimal custom role. The full format, what is enforced and the limits are in [Customer-safe deployment](https://codeurali.github.io/mcp-dataverse/customer-safe-deployment).

---

## Capabilities
## Capabilities

<!--sync:tools-->163<!--/sync--> tools in <!--sync:categories-->48<!--/sync--> categories (<!--sync:core-->144<!--/sync--> core plus <!--sync:app-->19<!--/sync--> that serve the MCP Apps), generated from the server's tool registry:

- **Read and query:** metadata, relationships, option sets, alternate keys, OData, FetchXML, paged retrieval, Relevance Search, delta sync
- **Write:** create, update, upsert, delete, assign, associate and disassociate, batch (up to 1,000 operations), bulk create, update, upsert and delete
- **Schema:** create tables, relationships and columns (including lookups), environment variables, web resources and table icons, sitemaps, publish customizations
- **Solutions:** list solutions and components, export, import, follow asynchronous jobs
- **Security:** roles, privileges, users, teams, business units, record access (check, grant, revoke), impersonation
- **Diagnostics:** audit log, plugin trace logs, workflow trace logs, duplicate detection, plugin steps and custom actions
- **Assistance:** tool router, tool tags, guides

[Full capabilities reference: every tool with its parameters](CAPABILITIES.md) · [By category on the site](https://codeurali.github.io/mcp-dataverse/capabilities)

---

## HTTP Transport

Run as an HTTP server for multi-client use:

```bash
MCP_TRANSPORT=http MCP_HTTP_PORT=3000 MCP_HTTP_SECRET=mysecret npx mcp-dataverse
```

| Env var                            | Default  | Description                                                                    |
| ---------------------------------- | -------- | ------------------------------------------------------------------------------ |
| `MCP_TRANSPORT`                    | `stdio`  | `http` enables the HTTP transport                                              |
| `MCP_HTTP_PORT`                    | `3000`   | Listen port (`/mcp` endpoint, `/health` probe)                                 |
| `MCP_HTTP_SECRET` / `BEARER_TOKEN` | —        | Static bearer token for inbound auth                                           |
| `ENTRA_TENANT_ID` + `ENTRA_CLIENT_ID` | —     | Validate inbound tokens as Entra v2.0 JWTs (RFC 9728 discovery auto-enabled)   |
| `MCP_HTTP_SESSION_TTL_MS`          | `1800000`| Idle session eviction timeout (30 min; `0` disables)                           |
| `MCP_HTTP_REQUIRE_AUTH`            | —        | `true` = refuse to start with no inbound auth configured                       |
| `MCP_HTTP_CORS_ORIGIN`             | `*`      | Allowed CORS origin; lock this down for hosted deployments                     |
| `MCP_HTTP_JSON_RESPONSE`           | `true`   | JSON responses (`false` = SSE streaming)                                       |

With nothing configured the HTTP server accepts every request and listens on all interfaces, which is meant for local development only. Connect from VS Code with:

```json
{
  "servers": {
    "dataverse": {
      "type": "http",
      "url": "http://localhost:3000/mcp",
      "headers": {
        "Authorization": "Bearer mysecret"
      }
    }
  }
}
```

---

## Troubleshooting

| Symptom                            | Fix                                                                                             |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| No sign-in prompt                  | The first tool call returns the sign-in URL and code in its error text; in VS Code also see **View → Output → MCP** |
| `No MSAL accounts found`           | Run `npx -p mcp-dataverse mcp-dataverse-auth https://yourorg.crm.dynamics.com`, then restart the server |
| `Authentication timed out`         | Restart the MCP server: a fresh code is generated automatically                                 |
| Server not appearing in Agent mode | Run `npx mcp-dataverse install` or `npx mcp-dataverse doctor`                                   |
| HTTP errors                        | Run `npx mcp-dataverse doctor` to diagnose config and connectivity                              |

---

## Performance Tip

MCP Dataverse is designed to be comprehensive, but most AI models work best with fewer tools in context. **Deselect the tools you don't need** in your client's tool picker (for example the VS Code Chat panel), or call `dataverse_suggest_tools` with a short description of the task, to keep the agent focused.

---

## Roadmap

| Version  | Feature                                                                                  | Status    |
| -------- | ---------------------------------------------------------------------------------------- | --------- |
| **v0.4** | HTTP transport + attribute management + schema consistency                               | Released  |
| **v0.5** | Enterprise auth (Client Credentials, Managed Identity, Entra JWT)                        | Released  |
| **v0.6** | MCP Prompts (5 templates) + MCP Resources (4)                                            | Released  |
| **v0.7** | Schema write (create table/relationship) + Record Access (share, merge) + MCP Apps       | Released  |
| **v0.8** | Read-only mode, solution and bulk tools, hardened HTTP and token cache, clean dependency audit | Released  |

[Full roadmap](https://codeurali.github.io/mcp-dataverse/roadmap) · [What's new in 0.8.0](https://codeurali.github.io/mcp-dataverse/whats-new)

---

## License

[MIT](LICENSE) © [Ali Taggaz](https://www.linkedin.com/in/alitaggaz/). The npm package contains the compiled server; the server's TypeScript source is not published.
