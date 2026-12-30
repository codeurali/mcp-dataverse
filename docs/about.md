---
title: About and architecture
description: The design principles behind MCP Dataverse, the MCP Template it grew from, how AI assistance is used, and who maintains it.
---

# About and architecture

MCP Dataverse is maintained by me, [Ali Taggaz](https://www.alitaggaz.com/resume). I am a senior consultant with more than five years of Power Platform, Dynamics 365 and Copilot delivery, and Dataverse is the system I spend most days in. This server exists because I wanted an agent to work against a real environment the way I do: read the schema first, act under a known identity, and report what it did.

The design choices matter more than the tool count. A server that lists many tools and returns large payloads is expensive. This one lists six and caps its output.

---

## The MCP Template

[MCP Template](https://github.com/codeurali/MCP_Template) is a public, MIT-licensed starter for building MCP servers that stay deterministic, debuggable and agent-friendly. It grew out of building this server and encodes the conventions that survived contact with a large tool surface. I maintain it alongside MCP Dataverse.

It is built around fifteen rules, among them:

- **Atomic tools.** One tool, one action. No hidden orchestration, no smart routers.
- **Structured outputs.** Every result is `{ summary, data, suggestions, warnings }`, delivered as both text and MCP `structuredContent`.
- **Annotations on every tool.** Read-only, destructive, idempotent and open-world hints are required, not optional.
- **Explicit destructive operations.** The riskiest operations require an explicit confirmation parameter.
- **Strict inputs.** Zod validates configuration and tool arguments. Invalid calls come back as tool errors the model can correct from.
- **Bounded outputs.** Small schemas, capped list sizes, paging instead of dumps.

The template also ships three entry points that share one server factory (stdio against an HTTP API, stdio against a local CLI, and Streamable HTTP), and a set of instructions for coding assistants so a new server starts from the same standards.

It targets one case: an MCP server that wraps an existing API or CLI. An MCP server with a different job, such as a memory store or a workflow engine, may not fit it, and it does not try to.

---

## How MCP Dataverse applies it

| Principle | In this server |
| :-------- | :------------- |
| Tools | <!--sync:core-->144<!--/sync--> core tools, reached through six front tools. `MCP_TOOLSET=all` lists every tool. [Which number is which](/capabilities#which-number-is-which). |
| Structured results | Core tools return the `{ summary, data, suggestions, warnings }` envelope as text and as MCP `structuredContent`, so clients can consume typed results. A shared `outputSchema` is available with `MCP_OUTPUT_SCHEMA=true` but is off by default: it was identical on every tool and made up about half of the tool list payload. |
| Explicit safety | Tools declare read-only and destructive annotations, and <!--sync:confirm-->14<!--/sync--> operations require `confirm: true`. Deletions are listed first. A client with an approval window asks you; without one, the agent can send the token back by itself: see [Security and guardrails](/security#what-is-not-protected). |
| Validated input | Zod schemas on tool inputs, with safe identifier patterns for table and relationship names. |
| Bounded output | Query caps, paging and a hard ceiling on records per call. |
| One source of truth | One tool registry is the single catalogue. The server, the counts on this site and the [tool reference](https://github.com/codeurali/mcp-dataverse/blob/master/CAPABILITIES.md) are generated from it, so published numbers come from the registry rather than from memory. |
| Layering | Entry point, server factory, tool registry, tool modules, Dataverse client. Transport wiring is separate from tool logic. |

Calls to Dataverse go through one HTTP client with retry and backoff for throttling and transient errors, and a typed error category (such as `ENV_LIMITATION`, `PERMISSIONS`, `SCHEMA_MISMATCH`) so an agent can tell a missing privilege from a disabled feature.

---

## AI assistance

I write this with AI coding assistants. Each change is typed, tested and reviewed by me before release.

---

## What it is not

It is a focused tool for one platform, built by one maintainer, and the server's source is not published. It does not replace Dataverse administration, a full solution lifecycle pipeline or a security review of your environment. The [roadmap](/roadmap) lists what is shipped and what is planned, and the known [limitations](/issues) are documented.

---

## Microsoft's server or this one?

Microsoft hosts and supports its own Dataverse server. If your agents live in Copilot Studio, or you need a vendor behind the tool, start there.

I built this one for the work around the data: solutions, security roles, traces, bulk changes. You run it yourself, and I maintain it alone.

You can also connect both.

---

## Links

- [MCP Dataverse on GitHub](https://github.com/codeurali/mcp-dataverse) · [npm](https://www.npmjs.com/package/mcp-dataverse) · [MCP Registry](https://registry.modelcontextprotocol.io/?q=dataverse)
- [MCP Template](https://github.com/codeurali/MCP_Template)
- [Ali Taggaz: resume](https://www.alitaggaz.com/resume) · [LinkedIn](https://www.linkedin.com/in/alitaggaz/)
