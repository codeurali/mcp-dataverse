---
title: What's new in 0.9.5
description: Six front tools, deletions listed first (an agent can confirm them itself without an approval window), code mode, HTTP on this machine by default, and what to check before you upgrade from 0.8.0.
---

# What's new in 0.9.5

Compared with 0.8.0 on npm. The full record is the [CHANGELOG](https://github.com/codeurali/mcp-dataverse/blob/master/CHANGELOG.md).

## Before you upgrade

**Your agent sees six tools.** The others are found with `dataverse_find_tools` and run through `dataverse_call_read`, `dataverse_call_write` or `dataverse_call_delete`. Calling one directly by name is refused, so update client rules that name tools (allow lists, approvals). `MCP_TOOLSET=all` brings the old list back.

**Deletions are announced first.** The first call returns the exact list. If your client has an approval window, it asks you; its box starts ticked, so read the first lines before you accept. Otherwise the agent gets a one-time `planToken`, valid for 10 minutes, and can send it back by itself without asking you. More in [Security](/security).

**HTTP listens on `127.0.0.1` by default.** 0.8.0 listened on every interface and allowed any browser origin. Another address needs a token.

**Large results are cut** at 80,000 characters (`MCP_MAX_OUTPUT_CHARS`).

**Table metadata is cached for 10 minutes** (`MCP_METADATA_CACHE_TTL_MS`, `0` turns it off).

## Added

**Code mode.** With `dataverse_run_script` the agent writes a short script and the server runs it: by default up to 200 write calls, 500 calls in all and 30 seconds. One batch call can carry up to 1,000 operations. Changes run at once and are not rolled back. A script cannot delete unless you set `MCP_CODE_MODE=delete`; `read` forbids changes.

**29 MCP Apps in the package.** 0.8.0 shipped no app files, so its panels could not open.

**More tools** for solution export and import, bulk changes, data import, data quality, access diagnosis, automation health and deployment checks. See [Capabilities](/capabilities).

## Changed

- Tools no longer carry the shared `outputSchema` (`MCP_OUTPUT_SCHEMA=true` restores it). `structuredContent` is the same.
- `dataverse_list_tables` returns one page at a time (`top`, `skip`).
- `dataverse_list_custom_actions` returns custom APIs and custom process actions, with new field names.
- An announced deletion refuses argument keys the tool does not declare, and lists at most 200 lines.
- The server is built on MCP SDK 2.

## Fixed

- No more false "done". A call that touches several records reports done, failed, skipped and remaining, and stops at the first failure.
- Search reports an error when it cannot read Dataverse's answer, instead of 0 results.
- `fetchAll` returns every page, or says it could not.
- Downloads up to 700,000 bytes come back whole, and binary files keep their bytes.
- A publish that stayed locked out now fails.
- The sign-in cache is written atomically.
