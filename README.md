# MCP Dataverse

<div align="center">

<img src="assets/logo.webp" alt="MCP Dataverse" width="180" />

## More Dataverse tools. Fewer tokens to start.

**Simple to use: your agent sees six tools, and the server guides it to the right one. Built by a Power Platform developer who uses it himself.**

Free, MIT-licensed. On npm since February 2026.<br>
Unofficial community project, not endorsed by Microsoft.<br>
Microsoft and Dataverse are trademarks of the Microsoft group of companies.

[![npm](https://img.shields.io/npm/v/mcp-dataverse)](https://www.npmjs.com/package/mcp-dataverse)
[![npm downloads](https://img.shields.io/npm/dm/mcp-dataverse)](https://www.npmjs.com/package/mcp-dataverse)
[![CI](https://github.com/codeurali/mcp-dataverse/actions/workflows/ci.yml/badge.svg)](https://github.com/codeurali/mcp-dataverse/actions/workflows/ci.yml)
[![Node 20+](https://img.shields.io/badge/Node.js-20%2B-green)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

**[Full documentation](https://codeurali.github.io/mcp-dataverse)** · [Changelog](CHANGELOG.md)

</div>

```bash
npx mcp-dataverse install
```

---

## The figures

**−74% tokens before your first question**, against Microsoft's Dataverse MCP server. This is what each server sends to the model before you ask anything: its list of tools and its instructions.

| Server                  | Tools listed | Tokens |
| :---------------------- | -----------: | -----: |
| MCP Dataverse 0.9.5     |            7 |  2,275 |
| Microsoft Dataverse MCP |           18 |  8,643 |

Default settings, same tokenizer (js-tiktoken, o200k_base), one sandbox, 29 December 2026. It is the size of what is loaded at start, not the cost of a task: finding a tool adds a call. With every tool listed at once, ours is larger: 53,441 tokens.

**149 tools behind 6 front tools.** Seven tools are listed. Your agent sees six; the seventh serves the MCP Apps only. Behind them are 149 tools it can use: 91 read, 42 create or change, 16 delete, remove or overwrite (counted in the 0.9.5 code, 30 December 2026). Four generic tools, such as batches, are counted as changes; the server checks each call and treats it as a deletion when it is one. Four of the 149 work only with the customer profile. Microsoft's server listed 18 in our sandbox. A count does not measure what each tool can do: one of Microsoft's calls the Dataverse API directly.

**200 write calls in one script.** The default limit of code mode, and you can raise it; one batch call can carry up to 1,000 operations. A script makes up to 500 calls in total and runs for up to 30 seconds. Changes run at once and are not rolled back. A script cannot delete by default.

**29 MCP Apps** open in clients that support MCP Apps (counted in the 0.9.5 code, 30 December 2026). Your agent opens 28 of them; Customer Space has its own profile.

By default, a deletion is listed first and needs a second step. The 0.9.5 source is not public.

---

## Six front tools. Everything else behind them.

| Front tool  | Name                    | What it does                                                        |
| :---------- | :---------------------- | :------------------------------------------------------------------ |
| Find        | `dataverse_find_tools`  | Finds the right tool among 149 and hands over how to call it        |
| Read        | `dataverse_call_read`   | Leads to the 91 tools that only read                                |
| Change      | `dataverse_call_write`  | Leads to the 42 tools that create or change                         |
| Delete      | `dataverse_call_delete` | Leads to the 16 tools that delete, remove or overwrite              |
| Script      | `dataverse_run_script`  | Chains the tools above in one call                                  |
| Open an app | `dataverse_open_app`    | Opens an interactive view in the chat                               |

- **It guides the agent.** It names the tool for the task, says how to call it, and answers a wrong name with the closest ones.
- **You decide what runs alone.** Reading, changing and deleting are separate tools, so your client can allow one and ask before another.
- **One setting makes it read-only.** Profiles narrow it further, and your Dataverse security roles still apply.

## One script instead of 200 calls

Code mode is built in. Your agent writes a short script, the server runs it. "Mark every overdue opportunity as cold":

```js
const late = await callAll('dataverse_query', {
  entitySetName: 'opportunities', select: ['opportunityid'],
  filter: 'statecode eq 0 and estimatedclosedate lt 2026-12-01'
});
for (const o of late)
  await call('dataverse_update', { id: o.opportunityid,
    entitySetName: 'opportunities',
    data: { opportunityratingcode: 3 } });
return { updated: late.length };
```

One update per record, so with the default limit this covers up to 200 records.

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

**3. Ask.** Restart your client and try "Who am I in Dataverse?", then "List my custom tables". If something is off, `npx mcp-dataverse doctor` checks your configuration, sign-in and connectivity.

> To look before you write, add `"MCP_READ_ONLY": "true"` to the `env` block: the agent can then read and investigate but not change anything.

## Update

```bash
npx mcp-dataverse update
```

No re-config required: it checks your existing setup and shows what changed. `npx` fetches the latest version on each run, so restarting your MCP client is enough.

**Coming from 0.8.0:** the default tool list is new and deletions are announced first. `MCP_TOOLSET=all` lists every tool again. Read the [changelog](CHANGELOG.md) before upgrading.

---

## Deletions

`dataverse_call_delete` and scripts show the exact list first (names, counts, cascade warnings), then run it on a yes. Where your client supports elicitation, the server asks you in an approval window; **its box starts ticked, so Enter then Accept runs the deletion**. Without elicitation, the agent gets the list and a one-time token: the server proves the agent received the list, not that you read it. `MCP_DELETE_VALIDATION=off`, for unattended use, turns the step off for direct `dataverse_call_delete` calls; deletions queued by a script are still announced and need approval. Under other profiles (`MCP_TOOLSET=all` and the like), a direct call to a delete tool relies on your client's own approval.

See [Security and guardrails](https://codeurali.github.io/mcp-dataverse/security) for what is and is not protected.

---

## Authentication

Three modes, chosen by where the server runs:

| Mode                      | When to use                                                                                       |
| :------------------------ | :------------------------------------------------------------------------------------------------ |
| **Device Code** (default) | Local development: interactive Microsoft login, token cached on disk                              |
| **Client Credentials**    | Unattended: CI/CD, Docker, Azure services. `authMethod: "client-credentials"` + app registration  |
| **Managed Identity**      | Azure-hosted (App Service, Container Apps): no secrets, `authMethod: "managed-identity"`          |

Dataverse security roles decide what is allowed; the server adds no privilege. The token cache is encrypted (AES-256-GCM, per-install salted key). For client credentials and managed identity setup, see the [Authentication docs](https://codeurali.github.io/mcp-dataverse/authentication).

---

## Environment variables

Every setting of `config.json` can also be set in the `env` block of your MCP client. The ones that change what the server exposes or how it behaves:

| Variable | Effect |
| :------- | :----- |
| `DATAVERSE_ENV_URL` | The environment to connect to, for example `https://yourorg.crm.dynamics.com`. |
| `AUTH_METHOD` | `device-code` (default), `client-credentials` or `managed-identity`. |
| `MCP_TOOLSET` | What is listed. `entry` (default): the front tools. `all`: every tool. Or a comma list of `core`, `data`, `schema`, `admin`, `bulk`, `apps`, or `customer` alone for a customer-safe server. |
| `MCP_READ_ONLY` | `true` refuses every write. |
| `MCP_CODE_MODE` | What a script may do: `read`, `write` (default: create and update) or `delete` (deletions are queued and announced). |
| `MCP_CODE_MAX_WRITES` | Write calls per script (default 200). |
| `MCP_DELETE_VALIDATION` | `on` (default) announces deletions and waits for a yes. `off` lets direct `dataverse_call_delete` calls delete at once; script deletions still need approval. |
| `MCP_REQUIRE_CONFIRMATION` | `true` makes destructive tools require a single-use confirmation token. |
| `MCP_CUSTOMER_SCOPE` | JSON text describing which tables, which records ("mine") and which columns a customer may see and change. Required when `MCP_TOOLSET=customer`. |
| `MCP_OUTPUT_SCHEMA` | `true` attaches the shared output schema to tools. |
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

<!--sync:tools-->163<!--/sync--> registered tools in <!--sync:categories-->48<!--/sync--> categories: the 149 your agent can use, plus 14 that serve the MCP Apps only. With `MCP_TOOLSET=all` they are all listed.

163 tools · 4 resources · 5 guided workflows · Three auth modes

- **Read and query:** metadata, relationships, option sets, alternate keys, OData, FetchXML, paged retrieval, Relevance Search, delta sync
- **Write:** create, update, upsert, delete, assign, associate and disassociate, batch (up to 1,000 operations), bulk create, update, upsert and delete
- **Schema:** create tables, relationships and columns (including lookups), environment variables, web resources and table icons, sitemaps, publish customizations
- **Solutions:** list solutions and components, export, import, follow asynchronous jobs
- **Security:** roles, privileges, users, teams, business units, record access (check, grant, revoke), impersonation
- **Diagnostics:** audit log, plugin trace logs, workflow trace logs, duplicate detection, plugin steps and custom actions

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
| `MCP_HTTP_CORS_ORIGIN`             | —        | The one browser origin allowed (`*` is ignored); loopback origins are allowed without it |
| `MCP_HTTP_HOST`                    | `127.0.0.1` | Listen address. Another address needs a token, or `MCP_HTTP_ALLOW_UNAUTHENTICATED=true` |
| `MCP_HTTP_JSON_RESPONSE`           | `true`   | JSON responses (`false` = SSE streaming)                                       |

With nothing configured the HTTP server listens on this machine only (`127.0.0.1`) and accepts requests from it without authentication. Connect from VS Code with:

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

## License

[MIT](LICENSE) © [Ali Taggaz](https://www.linkedin.com/in/alitaggaz/). The npm package contains the compiled server; the server's TypeScript source is not published.
