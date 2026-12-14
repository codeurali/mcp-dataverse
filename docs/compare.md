---
title: MCP Dataverse and Microsoft's Dataverse MCP server
description: A factual comparison of MCP Dataverse with the Dataverse MCP server that Microsoft publishes, with sources and the date they were checked.
---

# MCP Dataverse and Microsoft's Dataverse MCP server

Microsoft publishes its own Dataverse MCP server. If you are choosing an MCP server for Dataverse, you will meet both, so this page says plainly where they differ. It is a comparison of two tools that overlap, not a ranking.

> **Checked on 2026-12-13** against the Microsoft Learn pages listed at the end. Microsoft changes its tool surface often, so treat the Microsoft column as a snapshot and re-read the sources before deciding. Statements about Microsoft's server describe what its documentation lists; a capability that is not listed may still be reachable another way.

## In one paragraph

Microsoft's server is a hosted, supported endpoint with a deliberately small tool set (16 tools) and administration built into the Power Platform admin center. MCP Dataverse is a server you run yourself, with a much wider tool set (<!--sync:tools-->163<!--/sync--> tools) aimed at developers, administrators and integrators who need FetchXML, batch and bulk writes, solution export and import, audit, plugin traces and security role management. Many teams will want the first for end-user agents and the second for engineering and administration work, and the two can be connected to the same agent side by side.

## Side by side

| | Microsoft Dataverse MCP server | MCP Dataverse |
| :-- | :-- | :-- |
| **What it is** | A remote server at `https://<org>.crm.dynamics.com/api/mcp`, plus a local stdio proxy (`@microsoft/dataverse`, labelled Preview on npm) | An npm package (`mcp-dataverse`) you run locally over stdio or host yourself over Streamable HTTP |
| **Tools** | 16 documented tools: semantic search over data and schema, SQL `SELECT` reads, record create, update and delete, table create, update and delete, skills, file transfer, and calling custom APIs | <!--sync:tools-->163<!--/sync--> tools (<!--sync:core-->144<!--/sync--> core and <!--sync:app-->19<!--/sync--> MCP App bridge) across <!--sync:categories-->48<!--/sync--> categories. [Full list](/capabilities) |
| **Querying** | SQL `SELECT` with restrictions; semantic search when Dataverse search is enabled | OData, FetchXML (with optional automatic paging), Relevance Search, paged retrieval up to 50,000 records |
| **Writes at scale** | Per-record tools | Batch requests of up to 1,000 operations with changesets, and bulk create, update, upsert and delete tools |
| **Administration and diagnostics** | Tables and skills | Solutions (list, components, export, import), audit log, plugin and workflow trace logs, security roles and privileges, teams and users, record sharing, record merge, environment variables, connection references |
| **Sign-in** | Interactive sign-in or a client app registration, with admin consent per tenant | Device code, client credentials (app registration) or managed identity to Dataverse; an Entra ID JWT or a shared secret from callers in HTTP mode |
| **Who can use it** | Clients are allowlisted per environment by an administrator; row-level security and security roles apply | Whoever can start or reach the server acts as its configured identity; security roles apply, and you choose that identity |
| **Safety switches** | Administrator controls in the Power Platform admin center | Read-only mode (<!--sync:readOnly-->105<!--/sync--> read-only tools), destructive and read-only hints on every tool, `confirm: true` on <!--sync:confirm-->14<!--/sync--> tools, optional strict auth for HTTP. No per-tool allowlist |
| **Interactive UI** | Not listed in the pages checked | 29 MCP Apps, among them the table browser, FetchXML workbench, plugin trace viewer, schema explorer, RBAC inspector and an Action Review panel for bulk deletes |
| **Support and licence** | Microsoft | One maintainer, support through GitHub issues. The published package is MIT-licensed; the TypeScript source is not published |
| **Cost** | Microsoft documents billing of its tool calls in Copilot Credits; check the current terms for your licensing | No fee from this project. Normal Dataverse API limits and your tenant's licensing still apply |

## Where Microsoft's server is the better choice

- You want a hosted endpoint with a vendor behind it, and nothing to install or update on client machines.
- You manage access centrally: allowlisting which clients may connect to which environment is an administrator setting, not something you build.
- Your agents live in Copilot Studio and should use the first-party connection.
- You want semantic search across data and schema.

## Where MCP Dataverse is the better choice

- You need operations that Microsoft's documented tool list does not name: FetchXML, batch and bulk writes, associating and disassociating records, bound and unbound actions and functions, solution export and import, audit and trace logs, security role and privilege changes, record sharing and merge, impersonation, change tracking.
- You run unattended jobs, or host the server on Azure with a managed identity, and want an Entra ID JWT check on the way in.
- You want a read-only switch you control, so that an agent can investigate an environment without being able to change it.
- You want every result as typed `structuredContent` with a summary and suggested next steps, so an agent can chain calls.

## What MCP Dataverse does not do

- It does not offer semantic search or the skills tools.
- It does not cover Power Automate flows, canvas apps or Copilot Studio authoring.
- One server instance talks to one Dataverse environment.
- In HTTP mode every caller shares the server's Dataverse identity; Entra ID authenticates the caller but does not pass their identity through.
- It is a project with one maintainer. The source is private and only the compiled package is published, so you review behaviour through the documentation, the CHANGELOG and the package itself.

## Using both

They are independent MCP servers, so you can connect both to one agent. A practical split: let Microsoft's server serve the everyday data questions of business users, and give engineers and administrators MCP Dataverse in read-only mode for investigation, switching to write mode on a sandbox environment for builds and migrations. Start with [Getting started](/getting-started) and the [security page](/security).

## Sources

- [Microsoft Learn: Dataverse MCP server](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/data-platform-mcp) (tool list; page updated 2026-11-13)
- [Microsoft Learn: connect other MCP clients](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/data-platform-mcp-other-clients) (local proxy, sign-in, admin consent)
- [Microsoft Learn: manage the Dataverse MCP server](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/data-platform-mcp-disable) (client allowlisting)
- [Microsoft Learn: Dataverse MCP FAQ](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/data-platform-mcp-faq) (security roles, billing)

The MCP Dataverse column is checked against the tool registry of the released package: the tool and read-only counts on this page are generated from it.
