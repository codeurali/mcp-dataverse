# Changelog

All notable changes to this project will be documented in this file.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) — [Semantic Versioning](https://semver.org/).

---

## [0.9.6] - 2026-12-31

### Changed
- The 29 MCP Apps have a new look, in light and dark, and fill the width of the chat.
- The panels travel inside the app loader, so a host that hands over only the loader still shows them.
- The install wizard proposes the local (stdio) server by default.

### Fixed
- Apps opened in VS Code now connect to the host.
- Copy as Markdown works where the host blocks the clipboard API.
- The first sign-in waits longer for the device code.
- The bulk and batch descriptions say that elastic tables do not roll back.
- `update` no longer says npx always runs the latest version.

## [0.9.5] - 2026-12-30

Compared with 0.8.0 as published on npm. The server now registers 163 tools (101 in 0.8.0); by default it lists 7 entry tools that reach them.

### Read this before upgrading

- **New default tool list.** `tools/list` now returns six front tools and one tool that serves the MCP Apps only: `dataverse_find_tools`, `dataverse_call_read`, `dataverse_call_write`, `dataverse_call_delete`, `dataverse_run_script`, `dataverse_open_app` and `dataverse_app_call`. The other tools are reached through them; calling one of them directly by name is refused. Client rules that name individual tools (allow lists, approvals) need updating.
- **To get the old list back**, set `MCP_TOOLSET=all` (or `"toolset": "all"` in `config.json`): every tool is listed, as before. Narrower profiles: `core`, `data`, `schema`, `admin`, `bulk`, `apps`, or `customer` on its own.
- **Deletions are announced first.** Through `dataverse_call_delete` and scripts, the exact list (names, counts, cascade warnings) is shown, then run on a yes: your client's approval window where it supports elicitation, otherwise a one-time `planToken` valid for 10 minutes. Without elicitation the server proves the agent received the list, not that you read it. `MCP_DELETE_VALIDATION=off`, for unattended use, lets direct `dataverse_call_delete` calls delete at once; deletions queued by a script are still announced and need approval.
- **The approval box starts ticked.** In the approval window, Enter then Accept runs the deletion. Read the first lines, which give the size and the record names, before you accept.
- **HTTP transport listens on `127.0.0.1` only** (0.8.0 listened on all interfaces and allowed any browser origin). Another address (`MCP_HTTP_HOST`) needs a token, or `MCP_HTTP_ALLOW_UNAUTHENTICATED=true`. `MCP_HTTP_CORS_ORIGIN=*` is ignored.
- **Large results are cut** to 80,000 characters, row by row where the result is a list (`MCP_MAX_OUTPUT_CHARS`).
- **Table metadata is cached for 10 minutes**, so a change made elsewhere can take that long to show (`MCP_METADATA_CACHE_TTL_MS`, `0` turns the cache off).

### Added

- **Code mode** (`dataverse_run_script`): the agent writes a short script and the server runs it, with up to 200 write calls, 500 calls in total and 30 seconds by default (one batch call can carry up to 1,000 operations). Changes run at once and are not rolled back. A script cannot delete unless `MCP_CODE_MODE=delete`, and its deletions are then announced. `MCP_CODE_MODE=read` forbids changes.
- **29 MCP Apps, in the package.** 0.8.0 shipped no app files, so its panels could not open.
- **More tools**, including solution export and import, bulk create, update, upsert and delete (with a read-only preview), data import, data quality, access diagnosis and assignment, automation health, configuration comparison and deployment checks.
- **Settings:** `MCP_TOOLSET`, `MCP_REQUIRE_CONFIRMATION`, `MCP_CUSTOMER_SCOPE` (customer-safe profile), `MCP_CODE_MODE`, `MCP_CODE_MAX_WRITES`, `MCP_DELETE_VALIDATION`, `MCP_HTTP_HOST`, `MCP_MAX_CONCURRENT_REQUESTS`, `MCP_MAX_OUTPUT_CHARS`, `MCP_METADATA_CACHE_TTL_MS`, `MCP_OUTPUT_SCHEMA`.

### Changed

- The shared `outputSchema` is no longer attached to tools (`MCP_OUTPUT_SCHEMA=true` restores it); `structuredContent` is unchanged.
- `dataverse_list_tables` returns one page at a time (`top`, `skip`).
- `dataverse_list_custom_actions` returns custom APIs and custom process actions: `category`, `isPrivate`, `isReadOnly` and `asyncSupported` are gone; `kind`, `displayName`, `boundEntity` and others are new.
- Announced deletions refuse argument keys the tool does not declare. An announced list holds at most 200 listed lines.
- The server is built on MCP SDK 2.

### Fixed

- **No false "done".** A call or plan that touches several records reports done, failed, skipped and remaining, and stops at the first failure. A batch answered with HTTP 400 returns counts, including unknown ones. A bulk delete job is "submitted", never "done". In a script, a write with any unknown part stops the script.
- **Search** reads the documented answer of Dataverse search and reports an error instead of 0 results when it cannot; the personal data map says when its search was incomplete or a list was cut.
- **`fetchAll`** returns all pages, and says so when it could not.
- **Downloads** up to 700,000 bytes come back whole; larger files are refused with their size. Binary upload and download keep the file's bytes.
- A publish that stayed locked out now fails. `keepODataAnnotations`, `formattedValues` paging, `searchMode`, workflow and plug-in step filters and capability counts do what they say.
- The token cache is written atomically; an unreadable cache starts a new sign-in.

---

## [0.8.0] - 2026-12-13

### Added

- **`dataverse_delete_file`** -- New destructive tool that deletes the file stored in a Dataverse file or image column (`DELETE {entitySet}({id})/{column}`); the record is kept. It declares `readOnlyHint: false` / `destructiveHint: true`, so it is hidden and refused in read-only mode (`MCP_READ_ONLY=true`), carries the `DESTRUCTIVE_OP` guardrail warning, and is part of the `file_operations` guide. Tool count: 100 -> 101 (82 core + 19 app bridge).
- **Read-only mode** — Set `MCP_READ_ONLY=true` (or `"readOnly": true` in `config.json`) to expose only tools that declare `readOnlyHint: true` (64 of 100) and refuse every other call with a `PERMISSIONS` error. Tools without annotations are treated as writes. The server logs how many tools are exposed at startup.
- **MCP `structuredContent` + `outputSchema` on all 81 core tools** — Every tool result now carries machine-readable `structuredContent` (the `{summary, data, suggestions, warnings?, prerequisite?, errorCategory?}` envelope) alongside the text payload, and every core tool declares the shared envelope `outputSchema`. MCP clients can consume typed results instead of parsing `content[0].text`. The 19 MCP App bridge tools intentionally opt out (machine-facing JSON, not the agent envelope).
- **Idle session eviction for HTTP transport** — Sessions are now tracked with last-activity timestamps and evicted after `MCP_HTTP_SESSION_TTL_MS` (default 30 min, `0` disables). Prevents unbounded growth of the per-session Server+transport map when clients vanish without closing.
- **`MCP_HTTP_REQUIRE_AUTH=true` strict mode** — The HTTP server refuses to start with no inbound auth configured (no static secret, no Entra JWT). Opt-in guardrail for hosted deployments.
- **Startup hardening warnings** — Loud stderr warnings when running unauthenticated, and when CORS is `*` while auth is enabled.
- **`npm run docs:sync` / `npm run docs:check`** — Capability counts in README.md, package.json, server.json and CAPABILITIES.md are generated from the real tool registry (`src/tools/tool-modules.ts`, the single source of truth). `--check` mode fails when docs drift.

### Fixed

- **Six tools had no MCP annotations** — `dataverse_check_record_access` (read-only), `dataverse_grant_access`, `dataverse_revoke_access`, `dataverse_merge_records`, `dataverse_create_table` and `dataverse_create_relationship` now declare read-only/destructive/idempotent hints, so clients can ask for approval correctly and read-only mode can classify them. `dataverse_revoke_access` and `dataverse_merge_records` are marked destructive.
- **Stale guardrail entry** — The `dataverse_delete_file` guardrail entry now refers to a real tool (see Added) instead of a non-existent one.
- **`MCP_TRANSPORT` / `MCP_HTTP_PORT` env vars were silently ignored** — `parseTransportArgs()` only read CLI flags, so the documented README-style invocation (`MCP_TRANSPORT=http node dist/server.js`) started in stdio mode. Env vars now work; CLI flags still take precedence.
- **Pre-existing `tsc --noEmit` error in `src/update.ts`** (`match[2]` possibly undefined).

### Security

- **Salted key derivation for at-rest encryption (v2 blob format)** — The AES-256-GCM key now mixes a per-install 256-bit random salt (mode-0600 `~/.mcp-dataverse/.salt`) into derivation, replacing the purely deterministic machine+user seed that anyone with host knowledge could reproduce. v1 blobs still decrypt (transparent backward compatibility; MSAL cache auto-migrates on next write). Degrades gracefully to v1 when the salt file cannot be persisted.

- **Dependency security updates** -- `npm audit --omit=dev` went from 14 vulnerabilities (2 critical, 9 high) to 0. `@azure/msal-node` 2.x -> 7.2.4 (uuid bounds-check advisory and the authorization-code parameter disclosure advisory), `@modelcontextprotocol/sdk` -> 1.32.2 (and with it `@hono/node-server`, `hono`, `body-parser`, `express-rate-limit`, `ip-address`, `cross-spawn`, `fast-uri`), `zod` 3 -> 4.
- **Zod 4 migration** -- `z.literal(true, { errorMap })` became `{ message }`, `z.record(valueType)` became `z.record(z.string(), valueType)`, and record/GUID inputs use `z.guid()` instead of `z.string().uuid()`: Zod 4's `uuid()` enforces RFC version/variant bits and would reject some real Dataverse GUIDs, whereas `z.guid()` accepts any 8-4-4-4-12 hex GUID as before.

### Internal

- **`src/tools/tool-registry.ts`** — `ToolDefinition.outputSchema`, `ToolResult.structuredContent`, `ToolModule.skipOutputSchema`, shared `STRUCTURED_OUTPUT_SCHEMA` auto-attached at registration.
- **`src/tools/tool-modules.ts`** — New module: the tool-module catalogue + `buildFullRegistry()`, single source of truth consumed by `server.ts` and `scripts/docs-sync.ts`.
- **`src/apps/app-registry.ts`** — New module: data-driven MCP App registry replacing ~200 lines of per-app boilerplate in `server.ts` (5× resource consts + 5× path resolvers + 5× read branches → one table + one loop). Adding app #6 is now one registry entry.
- **Impersonation dispatch normalized** — `handleImpersonateTool` is registered through the standard `ToolHandler` signature (dispatch bound via closure); the `IMPERSONATE_NAMES` special case in the CallTool handler is gone.
- **`src/server.ts`** — 574 → 255 lines.
- **`src/http-server.ts`** — Session tracking (`lastSeen`), sweeper with `unref()`, strict-auth check, hygiene warnings; exported `resolveSessionTtlMs` / `isAuthRequired` for tests.
- **`src/auth/crypto-utils.ts`** — Reworked as `createDiskCrypto(saltFile)` factory (unit-testable) with module-level convenience API preserved.
- **Tests** — +34 unit tests (tool-registry, app-registry, transport, crypto-utils, structuredContent, http-server config): 741 → 775.

---

## [0.7.11] — 2026-11-01

### Fixed

- `server.json` now marks `DATAVERSE_ENV_URL` as required. Clients that install from the MCP Registry (such as the VS Code MCP gallery) did not ask for it, and the server then exited on startup with `environmentUrl: Required`. No runtime code changes; `dist/` is identical to 0.7.10.

---

## [0.7.10] — 2026-10-13

### Fixed

- `server.json` description shortened to meet the MCP Registry 100-character limit, so the release is registered in the MCP Registry again (v0.7.7 to v0.7.9 failed that step with a 422).
- Publish workflow no longer fails when the `server.json` sync cannot be pushed to `master`.

---

## [0.7.9] — 2026-10-10

### Fixed

- Server crashed on startup with `ERR_MODULE_NOT_FOUND` for `@modelcontextprotocol/ext-apps` on clean installs (`npx -y mcp-dataverse`) since v0.7.6. The package is no longer imported at runtime; the MCP app MIME type is inlined. ([#5](https://github.com/codeurali/mcp-dataverse/issues/5))

---

## [0.7.7] — 2026-07-21

### Added

- **`npx mcp-dataverse update`** — Non-interactive update checker. Confirms existing configuration, shows current version, and displays what changed in the latest release. No re-config required; `npx` auto-fetches the latest version on each run.

### Internal

- **`src/update.ts`** — New module with `runUpdate()` entry point.
- **`src/server.ts`** — Registered `update` CLI argument in `entry()`.
- **`README.md`** — Added Update section with usage instructions.

---

## [0.7.6] — 2026-07-21

### Added

- **`dataverse_create_web_resource`** — Creates a web resource (SVG, PNG, JPG, GIF, ICO) in Dataverse via `POST webresourceset`. Required prerequisite for assigning custom icons to model-driven app tables. Accepts base64-encoded content and returns the name to be used as `iconVectorName`.
- **`dataverse_set_table_icon`** — Sets, changes, or removes the icon on a model-driven app table via `PUT EntityDefinitions`. Supports `IconVectorName` (SVG, preferred), `IconLargeName`, and `IconMediumName` (legacy PNG). Uses GET→PUT pattern to comply with Dataverse's requirement for full entity definition replacement on metadata updates.
- **`dataverse_create_table`** — New optional parameter `iconVectorName` allows assigning an SVG icon at table creation time.

### Fixed

- **Dataverse EntityDefinitions PATCH limitation**: The `IconVectorName` property cannot be set via PATCH — Dataverse requires PUT with the full entity definition. Added `replaceEntityDefinition()` method using HTTP PUT, fetching the complete metadata, mutating icon fields, and replacing the entire definition.

### Internal

- **`src/tools/webresource.tools.ts`** — New module with `webresourceTools` array and `handleWebresourceTool` dispatcher.
- **`src/dataverse/dataverse-client.ts`** — Added `createWebResource(body)` method (POST `webresourceset`) and `IconVectorName` to `listTables()` `$select`.
- **`src/dataverse/dataverse-client.metadata.ts`** — Added `replaceEntityDefinition()` method (PUT `EntityDefinitions` with `MSCRM.MergeLabels`).
- **`src/dataverse/types.ts`** — Added `IconVectorName`, `IconLargeName`, `IconMediumName` to `EntityMetadata` interface.
- **`src/tools/metadata-write.tools.ts`** — Added `SetTableIconInput` Zod schema and `dataverse_set_table_icon` handler.
- **`src/tools/schema.tools.ts`** / **`src/tools/schema.tools.defs.ts`** — Added `iconVectorName` parameter to `CreateTableInput` and body builder.
- **`src/server.ts`** — Registered `webresourceTools` in tool registry.

### Stats

- 81 tools (was 79) · 4 MCP resources · 5 MCP prompts · 28 categories

---

## [0.7.5] — 2026-04-14

### Fixed

- **BUG-041 — `dataverse_check_record_access` bound-function regression**: `RetrievePrincipalAccess` is a **bound** OData function on the principal entity (system user or team), not a standalone function. The previous implementation called it as an unbound function, causing runtime failures. Fixed: `executeBoundFunction(principalEntitySet, principalId, "RetrievePrincipalAccess", { Target })`. All 10 access-check tests now pass.
- **BUG-A — `dataverse_merge_records` missing `@odata.type`**: The `updateContent` payload was missing the mandatory `@odata.type` annotation (`application/json;type=entry`), causing the Merge action to reject non-empty update bodies. `@odata.type` is now injected automatically before the OData POST.
- **BUG-024 — `dataverse_create_relationship` lookup prefix**: The auto-generated lookup column name (`referencingEntity + "id"`) incorrectly reused the referencing entity schema name without deriving its publisher prefix. The prefix is now extracted directly from `referencingEntity` (first segment before `_`). Example: `account → new_testcr01` now correctly produces `new_accountid`.
- **BUG-B — `dataverse_merge_records` custom entity error**: Merging custom entities returned an opaque OData stack trace. The tool now catches the unsupported-entity error and returns a clear, actionable message explaining that `Merge` is restricted to OOB entity types (Account, Contact, Lead, Incident).

---

## [0.7.0] — 2026-04-12

### Added

- **`dataverse_create_table`** — Create a new custom entity (table) in Dataverse by POSTing to `/EntityDefinitions`. Accepts schema name, display names, ownership type (`UserOwned` / `OrganizationOwned`), notes, activities, audit flags, and primary name column config. Returns the new `metadataId`.
- **`dataverse_create_relationship`** — Create a One-to-Many or Many-to-Many relationship via `/RelationshipDefinitions`. Supports cascade delete configuration (1:N) and custom intersect entity names (N:N). Returns the new `metadataId`.
- **`dataverse_check_record_access`** — Check which access rights a user or team holds on a specific record using the `RetrievePrincipalAccess` OData function. Returns parsed rights list (`ReadAccess`, `WriteAccess`, etc.).
- **`dataverse_grant_access`** — Grant record-level sharing to a user or team via the `GrantAccess` Dataverse action. Supports all standard AccessMask rights.
- **`dataverse_revoke_access`** — Revoke all shared access from a user or team via the `RevokeAccess` Dataverse action.
- **`dataverse_merge_records`** — Merge two records of the same type via the `Merge` Dataverse action. The subordinate is deactivated and its data carried over to the target. Requires `confirm: true` to prevent accidental execution.

### Internal

- **`src/tools/schema.tools.ts`** — New module with `schemaTools` array and `handleSchemaTool` dispatcher.
- **`src/tools/record-access.tools.ts`** — New module with `recordAccessTools` array and `handleRecordAccessTool` dispatcher.
- **`src/dataverse/dataverse-client.metadata.ts`** — Added `createEntityDefinition(body)` method (POST `/EntityDefinitions`, extracts GUID from `OData-EntityId` response header).
- **`src/tools/router.tools.ts`** — Added tags and descriptions for all 6 new tools.
- **`tests/unit/schema-tools.test.ts`** and **`tests/unit/record-access-tools.test.ts`** — 25 new tests; total test suite: 691.

### Stats

- 79 tools (was 73) · 4 MCP resources · 5 MCP prompts · 27 categories

---

## [0.6.0] — 2026-04-12

### Added

- **MCP Prompts** — 5 pre-built workflow prompts exposed via the MCP `prompts/list` + `prompts/get` protocol endpoints. Clients that support MCP Prompts (Claude, Copilot) can invoke them as slash commands or one-click workflow starters:
  - `analyze-org-health` — Complete org health check: identity, table inventory, security roles, workflow health, plugin steps, audit logging.
  - `data-quality-check` — Data quality analysis for a table (required arg: `tableName`, optional: `sampleSize`): null rates, duplicates, stale records, referential integrity.
  - `schema-review` — Expert schema review for a table (required arg: `tableName`): columns, naming conventions, relationships, alternate keys, views.
  - `security-audit` — Security model audit: users, roles, over-privileged accounts, teams, business unit hierarchy.
  - `analyze-workflow` — Workflow/flow analysis (optional args: `workflowName`, `statusFilter`): ownership, execution traces, plugin overlap, modernisation candidates.
- **`prompts: {}` capability** — `server.ts` now advertises prompt support in the MCP server capabilities block.

### Internal

- **`src/prompts/prompt-provider.ts`** — Prompt catalogue (`PROMPTS` array) + `listPrompts()` / `getPrompt(name, args)` public API. Each builder function renders the step-by-step prompt text with the exact tool names the AI should call.
- **`tests/unit/prompt-provider.test.ts`** — 28 unit tests covering: prompt count, argument definitions, error handling (unknown name, missing required arg), tool name references per prompt, and argument interpolation.

---

## [0.5.0] — 2026-03-24

### Added

- **Client Credentials auth** — App Registration-based service identity for unattended scenarios: CI/CD pipelines, Docker, Azure services. Configured via `authMethod: "client-credentials"` plus `tenantId`, `clientId`, and `clientSecret` (or `AZURE_CLIENT_SECRET` env var — recommended over config file).
- **Managed Identity auth** — zero-secret outbound auth for Azure-hosted deployments (App Service, Container Apps, Azure VMs). Supports both system-assigned and user-assigned identities (`managedIdentityClientId`). Configured via `authMethod: "managed-identity"`.
- **Entra JWT inbound validation** — when the server runs in HTTP transport mode, bearer tokens are validated against Entra ID JWKS. Implements RFC 9728 `/.well-known/oauth-protected-resource` for automatic MCP client discovery. Validation covers RS256 signature, issuer (`login.microsoftonline.com/{tenantId}/v2.0`), audience (bare GUID), required scope, `exp`/`nbf`, and 30-second clock skew. JWKS is cached with automatic rotation on `kid` miss.
- **`authMethod` config option** — selects the auth provider: `"device-code"` (default, unchanged behavior), `"client-credentials"`, or `"managed-identity"`. Also available as the `AUTH_METHOD` environment variable.
- **New environment variables** — `AUTH_METHOD`, `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `AZURE_MANAGED_IDENTITY_CLIENT_ID` map to their config equivalents. Documented in `config.example.jsonc`.

### Documentation

- New `/authentication` section with one page per method: Device Code, Client Credentials, Managed Identity. Includes Azure platform setup steps, Dataverse App User registration, environment variable reference, and a sequence diagram for the hosted flow.

### Internal

- **`src/auth/auth-provider.interface.ts`** — `AuthProvider` contract; all providers implement `getToken(resource): Promise<string>`.
- **`src/auth/auth-provider.factory.ts`** — Reads `authMethod` from config/env and instantiates the correct provider. Adding a new method requires no changes outside the factory.
- **`src/auth/client-credentials-auth-provider.ts`** — MSAL confidential client flow (client_credentials grant) with in-memory token cache.
- **`src/auth/managed-identity-auth-provider.ts`** — Azure IMDS token endpoint (`169.254.169.254`); falls back to `DefaultAzureCredential`-style resolution for user-assigned identities.
- **`src/auth/entra-jwt-validator.ts`** — HTTP middleware; validates inbound Bearer tokens for the HTTP server.
- **`src/auth/crypto-utils.ts`** — JWKS fetch + caching utilities extracted into a shared module.

---

## [0.4.7] — 2026-03-08

### Fixed

- **BUG-035 — `dataverse_add_role_privileges` wrong action name**: The OData bound action for adding privileges to a role is `AddPrivilegesRole` (no "To"). A spurious "To" introduced in a previous fix session caused `0x80060888 Resource not found` errors. Fixed in `role-privileges.tools.ts`; action name is now driven by the `CRM_BOUND_ACTIONS` constants file to prevent recurrence.
- **BUG-036 — `dataverse_replace_role_privileges` wrong action name**: Same root cause — `ReplacePrivilegesRole` (no "To") is the correct Dataverse OData action name. Fixed identically.
- **`scripts/check-file-size.js` false positive**: The line counter used `.split('\n').length` which counted a trailing newline as a phantom extra line, causing `dataverse-client.ts` (450 real lines) to fail the 450-line limit check. Fixed with `.trimEnd()` before splitting.

### Internal

- **`src/dataverse/crm-action-names.ts`** — New constants file (`CRM_BOUND_ACTIONS`, `CRM_FUNCTIONS`) as single source of truth for all Dataverse CRM action/function names. JSDoc links to the official Microsoft WebAPI reference. Prevents inline string typos for all future callers.
- **`tests/unit/role-privileges-tools.test.ts`** — 13 new contract tests including explicit `.not.toContain("To")` guards on action names. Total test suite: 588 tests.

---

## [0.4.6] — 2026-03-08

### Added

- **`dataverse_create_sitemap`** — New tool to create or update a model-driven app sitemap. Builds the XML structure from `areas` (groups) containing `sub_areas` (entries), publishes it to Dataverse, and optionally attaches it to an existing App Module via `appModuleUniqueName`. Zod-validated inputs; idempotent upsert via GET + conditional PATCH.

### Fixed

- **BUG-038 — `dataverse_suggest_tools` phantom registry**: `TOOL_TAGS` and `TOOL_DESCRIPTIONS` in `router.tools.ts` previously held arbitrary string keys that were out-of-sync with the real tool registry (phantom entries, missing real tools). Both maps are now rebuilt against the live 73-tool registry — every key is a real callable tool name. `suggest_tools` and `list_tool_tags` now return accurate routing guidance.
- **`dataverse_get_role_privileges` — documentation enriched**: Description now documents the Dataverse OData quirk where the entity set for role privileges is named `roleprivilegess` (double‑s). A FetchXML join pattern using `roleprivileges` ↔ `privilege` is included as a reliable alternative when the OData endpoint returns empty results.

### Removed

- **`dataverse_list_solutions`** — Removed. Listing solutions has low AI-agent utility and is adequately covered by the Dataverse UI or PAC CLI for human operators.
- **`dataverse_solution_components`** — Removed. Superseded; component management is out of scope for AI-agent automation at this stage.
- **`dataverse_add_solution_component`** — Removed. ALM operations require human review and are better handled via dedicated ALM tools (PAC CLI, pipelines).
- **`dataverse_remove_solution_component`** — Removed. Same rationale as above.

---

## [0.4.5] — 2026-03-06

### Fixed

- **BUG-033 — `dataverse_search`: `querytype` invalid as top-level parameter**: The `searchType: "full"` option was incorrectly sent as `body.querytype = "full"` (top-level). Per the Search API v2.0 spec, `querytype` belongs inside the serialized `options` string. `searchType: "full"` now maps to `body.options = '{"querytype":"lucene"}'`. `searchType: "simple"` (default) produces no `options` field.
- **BUG-034 — `dataverse_search`: `select` invalid as top-level parameter**: The `select` parameter was sent as a top-level field in the request body, which is not recognized by the v2.0 API. Selected columns must be per entity (`selectColumns`). `select` is now embedded inside each object of the `entities` array as `selectColumns`.
- **BUG-035 — `dataverse_search`: `entities` must be a JSON-serialized string**: The `entities` array was sent as a native JSON array. The Search API v2.0 requires `entities` to be a **JSON-serialized string** of entity objects (`"[{\"name\":\"account\",...}]"`), not a native array. Parameter is now serialized via `JSON.stringify(entityObjects)`.
- **BONUS — `facets` and `orderby` serialized as JSON strings**: Per the v2.0 API spec (both parameters typed as `string`), `facets` and `orderby` are now passed as `JSON.stringify(...)` of their arrays, not as native arrays.

---

## [0.4.4] — 2026-03-06

### Fixed

- **BUG-029 — `isError` absent from `content[0].text` body**: All tool errors returned `result.isError = true` at the MCP envelope level, but the inner `content[0].text` JSON body did not include `isError`. AI agents that parse the text body would not detect the error and could try to use the result as valid data. `output.utils.ts` now consistently sets `isError: true` inside the serialized text body whenever `errorCategory` is present.
- **BUG-032 — `dataverse_search`: `returntotalrecordcount` invalid in v2.0 payload**: The `returntotalrecordcount` parameter from the v1.0 API was still being sent in the v2.0 request body. The correct v2.0 parameter is `count` (boolean). Removed `returntotalrecordcount`; the v2.0 API already returns counts via `QueryContext.@Search.totalCount` in the response.

---

## [0.4.3] — 2026-03-06

### Fixed

- **BUG-025 — `dataverse_update_entity`: suggestions included non-modifiable attributes**: The suggestion list returned after a preflight failure or as guidance could include read-only system attributes. The suggestion generator now filters to modifiable attributes only.
- **BUG-028 — `dataverse_delete_attribute`: raw exception on protected columns**: Deleting OOB (out-of-box) attributes or columns with active dependencies raised an unhandled exception. The tool now catches `0x80048405` (managed attribute) and `HAS_DEPENDENCIES` codes and returns a structured error with `errorCategory: "SCHEMA_MISMATCH"` and an actionable message.
- **BUG-030 — `dataverse_update_entity`: missing preflight check**: Large metadata PATCH calls could fail mid-way if environment prerequisites were not met. A `hasSysAdmin` preflight check is now performed before executing any write.
- **BUG-031 — `dataverse_search`: `searchMode` invalid as top-level parameter in v2.0**: The `searchMode` parameter (valid in v1.0) is not a recognized top-level parameter in the v2.0 API. Removed from the request body to eliminate `0x80048d19` deserialization errors.

---

## [0.4.2] — 2026-03-07

### Changed

- **Uniform camelCase parameter names in `dataverse_create_annotation`**: `notetext` → `noteText`, `filename` → `fileName`, `mimetype` → `mimeType`, `documentbody` → `documentBody`. Dataverse wire field names in the POST body are unchanged.
- **`errorCategory` in all structured error responses**: `formatPrerequisiteError` now automatically infers and includes `errorCategory` (`ENV_LIMITATION` for `feature_disabled`, `PERMISSIONS` for `permission_required`, `SCHEMA_MISMATCH` for `schema_missing`). `dataverse_delete_attribute` (error codes `0x80048405`, `HAS_DEPENDENCIES`) and `dataverse_update_entity` (`0x80060888`) also include `errorCategory: "SCHEMA_MISMATCH"` in their error payloads.
- **`dataverse_search` expanded error detection**: The Relevance Search disabled check now uses a comprehensive regex covering HTTP 403/404/400, `0x80048D0B` (official Dataverse error code for disabled search), `search disabled`, `search not configured`, and `search unavailable` messages — up from 2 patterns to 7.
- **Search API upgraded to v2.0**: The Dataverse search endpoint is now `/api/search/v2.0/query` (was `v1.0`, which is legacy/deprecated).

---

## [0.4.1] — 2026-03-06

### Fixed

- **A1 — Customization lock retry**: `requestWithRetry` now detects HTTP 400 responses with Dataverse error code `0x80071151` (import-job lock) and automatically retries up to 5 times with exponential backoff (5 s → 10 s → 20 s → 40 s → 80 s). Prevents all write tools from failing during concurrent deployments.
- **A2 — Timeout masking success on `dataverse_create_lookup_attribute`**: A network timeout on the relationship creation POST no longer results in a confusing error. The tool now verifies via `getTableMetadata` whether the attribute was actually created; if found, it returns a success response with a warning and skips publish (the operation was committed server-side).
- **A3 — `dataverse_get_relationships` missing custom lookups on large tables**: The three relationship navigation properties (`OneToManyRelationships`, `ManyToOneRelationships`, `ManyToManyRelationships`) now follow `@odata.nextLink` pagination. Previously only the first page was fetched; on tables with 100+ relationships (e.g. `lead`) custom lookup columns from page 2 were silently dropped.
- **A4 — `dataverse_get_attribute_option_set` unsupported on MultiSelectPicklist**: The metadata type list now includes `MultiSelectPicklistAttributeMetadata`, allowing option retrieval for multi-select columns (previously returned a "not a valid option-set attribute" error).

---

## [0.4.0] — 2026-03-05

### Added

- **Attribute Management** — 4 new tools:
  - `dataverse_create_attribute` — create columns for String, Memo, Integer, Decimal, Money, DateTime, Boolean, Picklist, MultiSelectPicklist, AutoNumber, Image types with full type-specific parameters (maxLength, precision, picklistOptions, autoNumberFormat, etc.)
  - `dataverse_update_attribute` — update column properties (display name, description, requirement level, searchability)
  - `dataverse_delete_attribute` — remove custom columns with a `confirm: true` guardrail (⚠️ permanent — deletes all data in the column)
  - `dataverse_create_lookup_attribute` — create a lookup (N:1) column that defines a 1:N relationship between two tables
- **HTTP Transport hardening**:
  - Bearer token auth with HMAC-SHA256 timing-safe verification (eliminates length timing oracle)
  - `WWW-Authenticate: Bearer realm="MCP Dataverse"` header auto-sent on 401
  - Configurable CORS via `MCP_HTTP_CORS_ORIGIN` env var
  - GET/DELETE requests without a `sessionId` now return 400 instead of silently failing
  - `enableJsonResponse` toggle via `MCP_HTTP_JSON_RESPONSE` env var for non-streaming clients

### Changed

- Schema: `confirm` parameter uses `const: true` on all destructive tools (uniform guardrail)
- Preflight: `hasSysAdmin` environment flag now handled in `checkPrerequisites` before tool dispatch
- Quality: `detect_duplicates` caches `EntitySetName` to eliminate redundant metadata calls per invocation
- Code: `attribute.tools.ts` split into `attribute.definitions.ts` (JSON schemas, 253 lines) + `attribute.tools.ts` (handlers, 202 lines) — both under the 400-line file limit
- `config.example.json` renamed to `config.example.jsonc` (supports comments)

### Fixed

- `MultiSelectPicklist` attribute type now correctly uses `OptionSetType: "MultiSelect"` (not `"Picklist"`)
- Batch executor: request body boundary now uses CRLF (`\r\n`) per RFC 2046 spec
- `dataverse_search`: URL now constructed from `environmentUrl` config (eliminates relative `../../` path hack)
- `dataverse_execute_function`: aliased typed parameters now correctly passed (not coerced to strings)
- `dataverse_execute_bound_function`: namespace prefix correctly applied when calling bound functions
- Metadata write operations: `MSCRM.MergeLabels: true` header added on all PUT/PATCH calls to preserve multi-language label translations
- `createRelationship`: reads `OData-EntityId` response header (metadata POST returns 204 No Content with no body)
- `buildLookupRelationshipBody`: SchemaName formula no longer generates double publisher prefix; 100-char length guard added
- `suggest_tools`: no longer surfaces non-callable internal tools to the AI agent

---

## [0.3.8] — 2026-03-02

### Changed

- **README** cleaned up — removed Battle-Tested section, removed Smithery/MCP Registry links (not yet listed), simplified troubleshooting
- **Roadmap v0.4** now includes Azure AD app registration and Managed Identity auth methods
- **Roadmap simplified** — removed MCP Resources milestone (tools already cover solutions, views, option sets), promoted Prompts to v0.5, moved OBO to ideas backlog
- **Docs site** switched to light theme with automatic dark mode (follows OS preference), modern accent colors
- **Community page** simplified — focus on testers, removed contributing/code sections

---

## [0.3.7] — 2026-03-02

### Added

- **GitHub Pages documentation site** — full Jekyll + Just the Docs theme at `codeurali.github.io/mcp-dataverse`
- New doc pages: Getting Started, Roadmap, Community, Capabilities, 5 Use-Case guides
- **Roadmap v0.4** expanded with schema consistency reinforcement (parameter naming, `errorCategory`, preflight checks)
- **Upcoming auth methods** documented — Azure AD (Client Credentials) and Managed Identity planned, architecture confirmed ready

### Changed

- CAPABILITIES.md updated to 63 tools, version alignment, ETag fix documented
- README.md refreshed with new docs site URLs and community links
- CHANGELOG backfilled with all versions from v0.2.0 through v0.3.6

---

## [0.3.6] — 2026-03-02

### Fixed

- **BUG-021 final fix** — `dataverse_update_entity`: `HasNotes` now sent as plain `boolean` (was incorrectly wrapped in `{ Value: bool }` — Dataverse expects `Edm.Boolean`, not `BooleanManagedProperty`)
- `dataverse_update_entity`: graceful error handling for `0x80060888` — returns structured JSON with actionable suggestions (e.g. enable org-level audit) instead of raw exception
- `IsAuditEnabled` / `ChangeTrackingEnabled` both return clear guidance when the operation is blocked at org level

---

## [0.3.5] — 2026-03-01

### Fixed

- **BUG-021** — `dataverse_update_entity`: `IsAuditEnabled` wrapped as `BooleanManagedProperty` (`{ Value: bool }`); `@odata.type: "#Microsoft.Dynamics.CRM.EntityMetadata"` added to PATCH body
- **BUG-022** — `dataverse_assign_role_to_user`: idempotence now functional — pre-check via `$expand=systemuserroles_association` before `associate`; returns `"already_assigned"` if role already present
- **BUG-023** — `dataverse_remove_role_from_user`: idempotence now functional — pre-check before `disassociate`; returns `"not_assigned"` if role absent

---

## [0.3.4] — 2026-03-01

### Added

- `dataverse_list_connection_references` — list Connection References in the environment (active/inactive count, connector details)

---

## [0.3.3] — 2026-03-01

### Added

- `dataverse_list_roles` — list Dataverse security roles with optional `nameContains` filter
- `dataverse_assign_role_to_user` — assign a security role to a user (`confirm: true` required)
- `dataverse_remove_role_from_user` — remove a security role from a user (`confirm: true` required)

---

## [0.3.2] — 2026-03-01

### Added

- `dataverse_update_entity` — modify entity metadata flags (HasNotes, ChangeTracking, Audit) with `confirm: true` required; auto-publishes by default
- `dataverse_create_environment_variable` — create an environment variable definition + value in Dataverse (`confirm: true` required)
- **Write guardrails** — `checkWriteGuardrails` on destructive tools surfaces `[WARN] DESTRUCTIVE_OP` in `data.warnings[]`

---

## [0.3.1] — 2026-03-01

### Fixed

- **BUG-018** — `dataverse_query`: `count=true` now shows total in summary (`"N records returned from X (total in dataset: Y)"`)
- **BUG-019** — `dataverse_get`: `expand` parameter now properly forwarded to `getRecord` (was silently ignored)
- **BUG-020** — `formattedValues: true` parameter added to `dataverse_query`, `dataverse_get`, `dataverse_execute_fetchxml`, `dataverse_retrieve_multiple_with_paging` — transmits `Prefer: odata.include-annotations` header; picklist fields return `{ value, label }` objects

### Added

- **Query guardrails** — `checkQueryGuardrails` surfaces warnings in response: `[WARN] NO_SELECT`, `[INFO] NO_FILTER`, `[WARN] LARGE_RESULT_SET`

---

## [0.3.0] — 2026-03-01

### Added

- `dataverse_list_workflows` — **reimplemented**: queries the real Dataverse `workflows` entity (Cloud Flows, Business Rules, Classic Workflows); supports `category`, `nameContains`, `top` parameters
- `dataverse_get_workflow` — **reimplemented**: retrieves a Dataverse Process by GUID with enriched `categoryLabel` / `stateLabel`
- `dataverse_list_guides` — new tool replacing old `list_workflows` behavior (lists 10 built-in MCP operational guides)
- `dataverse_get_guide` — new tool replacing old `get_workflow` behavior (returns step-by-step MCP guide by name)

### Fixed

- **BUG-013** — `dataverse_get_attribute_option_set`: summary showed "0 options" — handler used `Options` (PascalCase) but client returns `options` (camelCase)
- **BUG-014** — `dataverse_list_dependencies`: summary showed "1 dependencies" — fallback wrapped entire result object; now reads `count` directly
- **BUG-015** — `dataverse_retrieve_multiple_with_paging`: summary showed "X records across 1 pages" — used `result.pages` instead of `result.pageCount`
- `dataverse_publish_customizations`: added 120 s timeout for `PublishAllXml` / `PublishXml` (previously timed out on large solutions)
- `dataverse_list_users`: removed `.refine()` — all parameters now truly optional
- `dataverse_batch_execute`: summary now correctly shows `"2/2 operations succeeded"` instead of `"0/N"`
- `dataverse_solution_components`: summary count now accurate
- `dataverse_create_annotation`: actionable error message when `HasNotes=false` (instructions to enable Notes in Power Apps maker portal)

### Improved

- Enriched error messages across 6 tools: `get_environment_variable`, `set_workflow_state`, `execute_action`, `execute_bound_action`, `execute_bound_function`, `change_detection`

---

## [0.2.0] — 2026-02-28

### Added

- `dataverse_assign` — assign a record to a different user or team owner via `ownerid@odata.bind`
- `dataverse_list_teams` — list Dataverse teams with optional filter by team type (Owner / Access / Office / Security)
- `dataverse_update` now accepts optional `etag` parameter for optimistic concurrency (`If-Match: <etag>`); when omitted, behaviour is unchanged (`If-Match: *`)

### Security

- MSAL token-cache file now written with `mode: 0o600` (owner read/write only) on POSIX systems

---

## [0.1.5] — 2026-02-21

### Removed

- Removed `Dockerfile` and `.dockerignore` — Docker adds unnecessary complexity for an stdio-based MCP server distributed via `npx`; PAC CLI auth (recommended) does not work in containers
- Removed Docker section from README

---

## [0.1.3] — 2025-06-22

### Fixed

- Server startup crash when installed via `npx` — incorrect `package.json` path resolution from `dist/` (was `../../package.json`, now `../package.json`)

### Security

- **[HIGH]** `entitySetName` now validated against a safe identifier regex (`/^[a-zA-Z_][a-zA-Z0-9_]*$/`) across all tools — prevents path traversal within same origin (F-01)
- **[MEDIUM]** `relationshipName` and `relatedEntitySetName` now validated with the same safe identifier regex in relation tools (F-10)
- Consolidated all inline OData single-quote escaping calls to use the centralized `esc()` utility for consistency (F-06)

---

## [0.1.0] — 2025-04-01

### Added

48 tools covering the full Microsoft Dataverse Web API surface:

| Category                    | Tools                                                                                                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Auth**                    | `dataverse_whoami`                                                                                                                                                                                                        |
| **Metadata** (7)            | `dataverse_list_tables`, `dataverse_get_table_metadata`, `dataverse_get_relationships`, `dataverse_list_global_option_sets`, `dataverse_get_option_set`, `dataverse_get_entity_key`, `dataverse_get_attribute_option_set` |
| **Query** (3)               | `dataverse_query`, `dataverse_execute_fetchxml`, `dataverse_retrieve_multiple_with_paging`                                                                                                                                |
| **CRUD** (5)                | `dataverse_get`, `dataverse_create`, `dataverse_update`, `dataverse_delete`, `dataverse_upsert`                                                                                                                           |
| **Relations** (2)           | `dataverse_associate`, `dataverse_disassociate`                                                                                                                                                                           |
| **Actions / Functions** (6) | `dataverse_execute_action`, `dataverse_execute_function`, `dataverse_execute_bound_action`, `dataverse_execute_bound_function`, `dataverse_retrieve_dependencies_for_delete`, `dataverse_list_dependencies`               |
| **Batch** (1)               | `dataverse_batch_execute`                                                                                                                                                                                                 |
| **Change Tracking** (1)     | `dataverse_change_detection`                                                                                                                                                                                              |
| **Solution** (3)            | `dataverse_list_solutions`, `dataverse_solution_components`, `dataverse_publish_customizations`                                                                                                                           |
| **Impersonation** (1)       | `dataverse_impersonate`                                                                                                                                                                                                   |
| **Customization** (3)       | `dataverse_list_custom_actions`, `dataverse_list_plugin_steps`, `dataverse_set_workflow_state`                                                                                                                            |
| **Environment** (2)         | `dataverse_get_environment_variable`, `dataverse_set_environment_variable`                                                                                                                                                |
| **Trace** (2)               | `dataverse_get_plugin_trace_logs`, `dataverse_get_workflow_trace_logs`                                                                                                                                                    |
| **Search** (1)              | `dataverse_search`                                                                                                                                                                                                        |
| **Audit** (1)               | `dataverse_get_audit_log`                                                                                                                                                                                                 |
| **Quality** (1)             | `dataverse_detect_duplicates`                                                                                                                                                                                             |
| **Annotations** (2)         | `dataverse_get_annotations`, `dataverse_create_annotation`                                                                                                                                                                |
| **Users** (2)               | `dataverse_list_users`, `dataverse_get_user_roles`                                                                                                                                                                        |
| **Views** (1)               | `dataverse_list_views`                                                                                                                                                                                                    |
| **Files** (2)               | `dataverse_upload_file_column`, `dataverse_download_file_column`                                                                                                                                                          |
| **Org** (1)                 | `dataverse_list_business_units`                                                                                                                                                                                           |

### Security

- AES-256-GCM encrypted PAC CLI token cache
- SSRF protection on all outbound HTTP via URL allowlist
- UUID validation on all record ID parameters
- OData injection protection via `esc()` utility
- Path traversal protection on action/function name inputs
- Impersonation gated behind `callerIdHeader` (fail-closed design)
