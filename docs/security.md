---
title: Security and guardrails
description: How MCP Dataverse authenticates with Microsoft Entra ID, what the server can and cannot do, which guardrails exist, and the limits you should plan around.
---

# Security and guardrails

An agent connected to Dataverse can read and change business data, so the useful questions are: who does it act as, what stops a mistake, and what does the server not protect against.

MCP Dataverse holds no privileges of its own. Every call runs under a Microsoft Entra ID identity that you choose, and Dataverse security roles decide what is allowed. The guardrails reduce accidental damage. They are not a substitute for giving the identity only the access it needs.

**What your agent sees.** By default the server lists six front tools (find, read, change, delete, run a script, open an app) and one more that serves only the MCP Apps. The other tools are reached through them, and calling one of them directly by name is refused. Set `MCP_TOOLSET=all` to list every tool, as earlier versions did.

**A cautious way to start.** Use a sandbox environment and a dedicated identity with a minimal custom security role, switch on [read-only mode](#guardrails) (`MCP_READ_ONLY=true`) and let the agent investigate. Turn writes on only for the tasks that need them, and keep your client's approval prompts for `dataverse_call_write`, `dataverse_call_delete` and `dataverse_run_script` enabled.

| Control | Setting | Effect |
| :------ | :------ | :----- |
| Read-only mode | `MCP_READ_ONLY=true` | Only the <!--sync:readOnly-->105<!--/sync--> read-only tools are exposed; every other call is refused |
| Confirmation tokens | `MCP_REQUIRE_CONFIRMATION=true` | Destructive tools (delete, delete file, delete column, update table, bulk delete, solution import, undo of a spreadsheet import) refuse to run unless called with a single-use `confirmationToken` (valid 10 minutes, kept in memory) that their preview tool issued for exactly the same arguments. It proves the operation was previewed, not that a person looked at it: the Action Review panel is where the human decides |
| Announced deletions | on by default (`MCP_DELETE_VALIDATION`) | `dataverse_call_delete` returns the [exact list](#announced-deletions) first; a yes in the approval window runs it, or, without a window, the token the agent sends back |
| Code mode | `MCP_CODE_MODE=read`, `write` (default) or `delete` | What a script may do |
| Strict inbound auth | `MCP_HTTP_REQUIRE_AUTH=true` | The HTTP server refuses to start without a shared secret or Entra ID JWT validation |
| Token cache encryption | automatic | AES-256-GCM, per-install salted key, file mode `0600` (see [credentials](#where-credentials-are-stored)) |
| Destructive tools | automatic | Tools that delete or overwrite declare `destructiveHint`; <!--sync:confirm-->14<!--/sync--> require `confirm: true` |

---

## Authentication with Microsoft Entra ID

Three modes, all built on Microsoft's own identity platform through the MSAL library. The server never sees a user's password.

- **Device code** (default): calls run as the signed-in user, with their Dataverse roles. No secret; sign-in happens at Microsoft and the token cache on disk is encrypted. For local use.
- **Client credentials**: calls run as an Entra app registration, a Dataverse **Application User**. The secret comes from `AZURE_CLIENT_SECRET` or is encrypted in `config.json`. For CI/CD and unattended jobs.
- **Managed identity**: calls run as an Azure resource identity, also an Application User. No secret. For servers hosted on Azure.

Details worth knowing:

- Only `https://*.dynamics.com` environment URLs are accepted.
- Device-code sign-in uses Microsoft's shared public client ID, not an app registration that you own.
- Setup guides: [local](/authentication/local), [service principal](/authentication/service-principal), [managed identity](/authentication/hosted).

### Where credentials are stored

- **Device-code token cache:** `~/.mcp-dataverse/msal-cache.json`, encrypted with AES-256-GCM, file mode `0600`. The key is derived from machine and user identifiers plus a random per-install salt kept next to the cache.
- **Client secret in `config.json`:** encrypted the same way. Prefer the `AZURE_CLIENT_SECRET` environment variable, or managed identity, so that no secret is stored at all.

This protects the cache from casual copying. It does not protect against another process running as the same user, and it is not an operating-system keychain. If that matters in your environment, use client credentials with an environment variable, or managed identity.

---

## Hosted mode: who may call the server

In stdio mode the server is a local process and has no inbound authentication; whoever can start it acts as the configured identity.

In HTTP mode you choose how callers authenticate:

- **Entra ID JWT** (`ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`): signature against Microsoft's published keys, issuer, audience, RS256, expiry and not-before. The `scp` claim is checked when `ENTRA_REQUIRED_SCOPE` is set.
- **Static secret** (`MCP_HTTP_SECRET`): a bearer token, compared in constant time. It is not checked when the Entra ID variables are set.

Recommended settings for any shared deployment:

- Set one of the two options above, and set `MCP_HTTP_REQUIRE_AUTH=true` so the server refuses to start without authentication (it is off by default and only the exact value `true` enables it).
- Set `MCP_HTTP_CORS_ORIGIN` to your application's origin.
- Put TLS in front of the server; it speaks plain HTTP.
- Idle sessions are dropped after 30 minutes by default (`MCP_HTTP_SESSION_TTL_MS`, `0` disables).

**HTTP stays on this machine by default.** The HTTP server listens on `127.0.0.1` only. Without authentication it also refuses requests whose `Origin` or `Host` is not this machine, and it refuses to start on any other `MCP_HTTP_HOST` unless `MCP_HTTP_ALLOW_UNAUTHENTICATED=true`. It never answers `Access-Control-Allow-Origin: *`.

Entra mode authenticates the caller. It does not give each caller their own Dataverse identity: calls to Dataverse still use the single identity the server is configured with, so everyone who reaches the server shares its permissions.

---

## Authorization: Dataverse decides

The server adds no permissions. A missing privilege comes back as a `PERMISSIONS` error from Dataverse, which the agent can read and report.

- **Use a dedicated identity with a minimal custom security role.** For client credentials, create an Application User with only the privileges the workflow needs. This is the most effective control available.
- **Try it on a sandbox environment first.**
- **Avoid System Administrator** for the identity unless the task requires it.

### Impersonation

`dataverse_impersonate` runs one wrapped tool call as another user by setting the `MSCRMCallerId` header for that call only, and restoring it afterwards. Dataverse requires the executing account to hold the "Act on behalf of another user" privilege. The tool refuses to impersonate users with the System Administrator role, and it denies the request if that role lookup fails.

---

## Guardrails

Of the 149 tools, 91 only read, 42 create or change, 16 delete or overwrite. The [reference](https://github.com/codeurali/mcp-dataverse/blob/master/CAPABILITIES.md) marks <!--sync:destructive-->20<!--/sync--> as destructive: those 16, and four that can delete depending on what you pass them (the two action tools, batch and impersonation).

- **Confirmation.** <!--sync:confirm-->14<!--/sync--> tools require `confirm: true`: record and association deletion, role and privilege changes, column creation, update and deletion, table updates, table icons, environment variable creation and record merging.
- **Read-only mode.** `MCP_READ_ONLY=true` (or `readOnly` in `config.json`) exposes the <!--sync:readOnly-->105<!--/sync--> read-only tools and refuses every other call. It does not limit what a read tool can read: use a read-only security role for that.
- **Annotations.** Every tool declares read-only, destructive, idempotent and open-world hints. Outside read-only mode, your client decides what to do with them.
- **Bulk delete.** A query with no condition is refused unless you pass `allowUnfiltered=true`. Records deleted before a failure stay deleted.
- **Input.** Every call is validated with Zod; table and relationship names must match a safe pattern.
- **Queries.** 25 rows by default, at most 50 without a filter. `top` stops at 5,000 and paging at 50,000 records.
- **Batches.** At most 1,000 operations. On standard tables, `useChangeset` makes the writes one transaction and a `*_multiple` call rolls back as a whole. [Elastic tables](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/bulk-operations) have no transaction: a call can partly succeed.
- **Output.** Results are cut to 80,000 characters (`MCP_MAX_OUTPUT_CHARS`, 2,000 to 900,000).
- **Metadata cache.** Table metadata is kept 10 minutes (`MCP_METADATA_CACHE_TTL_MS`, `0` turns the cache off).
- **Retries.** 30 second timeout. Throttling is retried with backoff; a 504 or network error only when a replay is safe.
- **Errors.** A failure names its category, such as `PERMISSIONS`, and the steps to fix it when something is missing.
- **Warnings.** A large result or a missing filter is reported to the agent. It does not block the call.

---

## Announced deletions

With the default `entry` profile, `dataverse_call_delete` never deletes on the first call. The server checks every item, then returns every item in full (names, ids, operation and target, count, cascade warning), built from the arguments as the tool will read them, with a one-time `planToken` (10 minutes, one use, bound to the session and the server settings).

- A client with elicitation asks you directly and runs only on an explicit yes. `confirm: true` does not replace that yes.
- In that approval window the box starts ticked, so Enter then Accept runs the deletion. Read the size and the record names first.
- Several deletions go in `calls`, under one approval.
- Deletions queued by a script are listed the same way, with the same approval window and the same limit without one.
- `MCP_DELETE_VALIDATION=off` (config `deleteValidation`) makes direct `dataverse_call_delete` calls delete at once. It is meant for unattended use: set it on purpose.

There is no plan when:

- the list has more than 200 items (`MCP_MAX_PLAN_ITEMS`), does not fit the output limit, or has a line over 2,000 characters, or an argument is present that the tool does not read. Split the work or use `dataverse_bulk_delete` with its preview;
- a count is not known exactly;
- a bulk delete cannot be counted (a raw `queryExpression`, a filter the preview cannot translate, a failed read);
- the action is `BulkDelete`, `DeleteMultiple` or `DeleteAuditData`.

---

## Code mode

With `dataverse_run_script` the agent writes a short script and the server runs it. It saves calls, and it removes the pause between them, so know its limits.

- A script makes at most 500 calls, 200 of them writes (`MCP_CODE_MAX_WRITES`). One batch call can carry up to 1,000 operations.
- It runs for at most 30 seconds.
- Changes apply at once and are **not rolled back**.
- Deletions are refused unless `MCP_CODE_MODE=delete`; they are then queued and listed, and run like any announced deletion: on your yes in the approval window, or, without one, when the agent sends the token back.
- `MCP_CODE_MODE=read`, or read-only mode, forbids changes.

---

## Customer profile

`MCP_TOOLSET=customer` turns the server into a closed set of five tools (the identity tool and four customer-space tools) for a customer who may only see and complete their own records, with a scope that you write in `MCP_CUSTOMER_SCOPE`. It narrows what the server offers and filters every query; it does not replace Dataverse security. **The Dataverse security role of the identity stays the real boundary**: give that identity a minimal custom role. The scope format, the example, what is enforced and the limits are in [Customer-safe deployment](/customer-safe-deployment).

---

## What is not protected

Plan around these limits.

- **There is no per-tool allowlist.** By default the agent sees six front tools, but outside read-only mode they reach 145 of the 149, including those that delete (the four customer tools need the [customer profile](/customer-safe-deployment)). If an identity may delete records, the agent can ask to. Use read-only mode, limit the identity, narrow the profile (`MCP_TOOLSET`), or choose which front tools your MCP client allows. A client rule that names an individual tool has no effect under the default list.
- **`confirm` guards against model mistakes, not against a determined caller.** Anyone who can call the server can pass `confirm: true`. Batch requests, the bulk tools (including `bulk_delete`), solution import, `delete_file`, custom actions, record sharing (`grant_access`, `revoke_access`), `create_table` and `create_relationship` do not use `confirm`. A batch can contain deletes.
- **A script writes without asking.** Up to 200 write calls run with one approval of the script itself, or none if your client allows the tool, and they are not rolled back.
- **Annotations are advisory** outside read-only mode: a client decides whether to act on them.
- **Without elicitation, an announced deletion proves less.** The server proves the exact list was given to the agent, not that a human read it: an agent can send the `planToken` back without asking. Keep your client's approval on for `dataverse_call_delete`, or add `MCP_REQUIRE_CONFIRMATION=true`.
- **A bulk delete is counted when it is announced.** The plan shows the whole query; more records may match when the job runs.
- **The panel frame keeps `allow-same-origin`.** The frame that hosts an interactive panel is not fully isolated from the panel shell.
- **HTTP sessions are not tied to a signed-in user.** Whoever holds a session id and passes the server's authentication can use it, and any origin on `localhost` is accepted without a token. Do not expose the HTTP transport to people who should not share one identity.
- **With confirmation tokens on, the Spreadsheet Import panel cannot undo by itself.** `dataverse_undo_import` then needs a token from `dataverse_preview_write`: ask the assistant in the chat to undo the import, as the refusal says.
- **With `MCP_REQUIRE_CONFIRMATION=true` as well,** a deletion needs both: first the `confirmationToken` from its preview tool, passed in the arguments of `dataverse_call_delete` (checked when the list is announced, spent when it runs), then the yes and the `planToken`. A script cannot hold a `confirmationToken`: for its deletions the approved plan stands for it, except bulk delete and solution import, which a script cannot queue then.
- **Only the entry tools announce.** Under the other profiles the deleting tools are called directly, and approval is your client's, based on the tool hints. Buttons in the interactive panels delete on the user's click.
- **Record content is passed to the model as returned.** Text stored in records, notes or audit logs can contain instructions aimed at an agent, and the server does not filter it. Treat agent output on untrusted data accordingly, and keep write approvals on in your client.
- **Hosted mode shares one identity** among all callers, as described above.
- **Secrets in logs have not been formally audited.** Tokens and secrets are not written to tool output, but Dataverse error text is passed through, and a failed JWT check logs the unverified claims of the rejected token to stderr.
- **No server-side audit trail.** The server logs to stderr. Enable Dataverse auditing if you need a record of what was changed and by which identity.

---

## Supply chain

- Direct runtime dependencies: the MCP SDK (two packages), MSAL, jose, Zod, and the QuickJS WebAssembly engine that runs code mode (two packages).
- MIT license on the published package. Releases go to npm and to the official MCP Registry through a GitHub Actions workflow, and every change is listed in the [CHANGELOG](https://github.com/codeurali/mcp-dataverse/blob/master/CHANGELOG.md).
- The TypeScript source is not published. The public repository holds the compiled server, the documentation and the release workflows, so you cannot review the source; you can read the compiled package and the CHANGELOG, and the tool list and annotations are what any MCP client receives from the running server.

---

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use **Report a vulnerability** in the Security tab of the [GitHub repository](https://github.com/codeurali/mcp-dataverse/security). It creates a private advisory visible only to the maintainer and to you. The full policy is in [SECURITY.md](https://github.com/codeurali/mcp-dataverse/blob/master/SECURITY.md).
