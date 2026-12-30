---
title: How the tokens were counted
description: The method behind the start-up token figures of MCP Dataverse and Microsoft's Dataverse MCP server.
---

# How the tokens were counted

The figure is the size of what a server sends to the model before you ask anything: its list of tools and its instructions. It is not the cost of a task.

## Method

- **Calls:** `initialize` and `tools/list` only. No tool was called and no data was read.
- **Text counted:** `JSON.stringify({ tools })`, plus the server's `instructions` string.
- **Tokenizer:** `js-tiktoken` 1.0.21, encoding `o200k_base`. This is not Claude's own tokenizer, so a given model can count differently.
- **Settings:** defaults on both servers. Microsoft's server: its generally available endpoint, on one sandbox environment.

## Results

| Server | Tool list | Instructions | Total | Measured |
| :----- | --------: | -----------: | ----: | :------- |
| MCP Dataverse 0.9.5, default | 1,752 | 523 | 2,275 | 29 December 2026 |
| Microsoft Dataverse MCP | 8,643 | 0 | 8,643 | 29 December 2026 |
| MCP Dataverse 0.9.5, all tools listed | 53,065 | 376 | 53,441 | 30 December 2026 |

With default settings the total is 74% smaller. With every tool listed, ours is about six times larger than Microsoft's.

## What this does not show

- Finding a tool on demand adds a call and its answer.
- The cost of a task on either server was not measured.
- One environment on one day. Microsoft can change its tool list at any time.

## Count ours yourself

Start the server with `DATAVERSE_ENV_URL` set, send `initialize` then `tools/list`, and encode the two texts above with `js-tiktoken`. For all tools, set `MCP_TOOLSET=all`.
