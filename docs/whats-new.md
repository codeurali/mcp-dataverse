---
title: What's new in 0.8.0
description: The changes in MCP Dataverse 0.8.0 - read-only mode, solution and bulk tools, stronger HTTP and credential handling, updated dependencies - and what did not change.
---

# What's new in 0.8.0

Version 0.8.0 is about trust and reach: a way to make the server unable to write, tools for solutions and bulk data, tighter defaults for hosted use, and a clean dependency audit. This page lists what changed and what did not. The authoritative record is the [CHANGELOG](https://github.com/codeurali/mcp-dataverse/blob/master/CHANGELOG.md).

Upgrading needs no new configuration: restart your MCP client and `npx` fetches the new version. `npx mcp-dataverse update` shows what changed.

## Read-only mode

Set `MCP_READ_ONLY=true`, or `"readOnly": true` in `config.json`, and the server exposes only the tools that declare `readOnlyHint: true` (<!--sync:readOnly-->69<!--/sync--> of <!--sync:tools-->111<!--/sync-->). Any other call is refused with a `PERMISSIONS` error, and a tool with no annotations is treated as a write, so a missing hint can never widen what a read-only server allows. At startup the server logs how many of its tools are exposed. Six tools that had no annotations at all (`check_record_access`, `grant_access`, `revoke_access`, `merge_records`, `create_table`, `create_relationship`) now declare them.

This is a server-side switch, not a client setting: it holds even if the agent is told to write. See [Security and guardrails](/security).

## New tools

| Area | Tools | Notes |
| :--- | :---- | :---- |
| **Solutions** | `dataverse_list_solutions`, `dataverse_list_solution_components`, `dataverse_export_solution`, `dataverse_import_solution`, `dataverse_get_async_operation` | Export and import run as Dataverse asynchronous operations; follow them with `get_async_operation`. Import is marked destructive. |
| **Bulk data** | `dataverse_create_multiple`, `dataverse_update_multiple`, `dataverse_upsert_multiple`, `dataverse_preview_bulk_delete`, `dataverse_bulk_delete` | Up to 1,000 records of one table per call for the first three; `preview_bulk_delete` is a read-only preview (count and sample records, with an Action Review panel in hosts that support MCP Apps); `bulk_delete` submits a Dataverse job and refuses an unfiltered query unless you set `allowUnfiltered=true`. |
| **Files** | `dataverse_delete_file` | Deletes the file in a file or image column and keeps the record. Marked destructive, so read-only mode refuses it. |

The solution tools reverse an earlier decision to keep application lifecycle management out of scope; export and import are now supported. There are no tools to add components to a solution, to create patches or to compare environments. The three `*_multiple` tools can optionally bypass custom plug-in logic (`bypassCustomLogic`); that needs the `prvBypassCustomBusinessLogic` privilege and is off by default.

## Hosted use

- **`MCP_HTTP_REQUIRE_AUTH=true`** makes the HTTP server refuse to start unless a shared secret or Entra ID JWT validation is configured.
- **Idle session eviction.** HTTP sessions are dropped after `MCP_HTTP_SESSION_TTL_MS` of inactivity (default 30 minutes, `0` disables), so clients that vanish no longer accumulate server state.
- **Startup warnings.** The server warns on stderr when it runs without authentication, and when CORS is open (`*`) while authentication is on.
- **Transport variables now work.** `MCP_TRANSPORT` and `MCP_HTTP_PORT` were previously ignored, so `MCP_TRANSPORT=http node dist/server.js` started in stdio mode. The environment variables are honoured; command-line flags still take precedence.

## Credentials and dependencies

- **Salted key for the token cache.** The AES-256-GCM key now mixes in a random per-install salt (`~/.mcp-dataverse/.salt`, mode `0600`) instead of relying only on machine and user identifiers. Existing caches are read and migrated on the next write. If the salt file cannot be written, the server falls back to the previous scheme.
- **Dependency audit.** `npm audit --omit=dev` on the released dependency set reports 0 vulnerabilities, down from 14 (2 critical, 9 high) before the update. The MSAL library moved to a new major, the MCP SDK to 1.32, and Zod to 4.

## Results and apps

- **Typed results.** Every core tool result carries the `{summary, data, suggestions}` envelope as MCP `structuredContent` as well as text. The shared `outputSchema` is not attached to tools by default, because it was identical on every tool and made the tool list larger without describing the data; set `MCP_OUTPUT_SCHEMA=true` to restore it.
- **MCP Apps in the package.** The six MCP App bundles (table browser, FetchXML workbench, plugin trace viewer, schema explorer, RBAC inspector and the Action Review panel opened by `dataverse_preview_bulk_delete`) are part of the package; `npm pack --dry-run` lists all six. The 0.7.10 package did not contain them.

## What did not change

- Authentication still has three modes (device code, client credentials, managed identity) and Dataverse security roles still decide what is allowed.
- `confirm: true` is still required on the same <!--sync:confirm-->14<!--/sync--> tools, and it remains a guard against model mistakes rather than against a caller who is allowed to pass it.
- There is still no per-tool allowlist, one server talks to one environment, and in HTTP mode all callers share the server's Dataverse identity.
- The roadmap items [planned](/roadmap) (global option set and alternate key writes, native credential storage) are not in this release.
