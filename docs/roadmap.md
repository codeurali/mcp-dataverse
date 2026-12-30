---
title: Roadmap
description: What MCP Dataverse has shipped, what is planned next, and what is not scheduled.
---

# Roadmap

MCP Dataverse follows semantic versioning. [What's new](/whats-new) has the details of the latest release. Every item marked as released is in the [CHANGELOG](https://github.com/codeurali/mcp-dataverse/blob/master/CHANGELOG.md).

---

## Released

| Version | Date | Highlights | Status |
| :------ | :--- | :--------- | :----- |
| 0.9.5 | 2026-12-30 | Six front tools with `MCP_TOOLSET=all` for the old list, deletions listed first (approval window where the client has one, otherwise the agent can send the token back), code mode (`dataverse_run_script`), HTTP on `127.0.0.1` by default, the MCP Apps files in the package, more tools for imports, access, automation health and deployment checks | <Status kind="done">Released</Status> |
| 0.8.0 | 2026-12-13 | Read-only mode (`MCP_READ_ONLY`), solution tools (list, components, export, import, async operation), bulk tools (`create_multiple`, `update_multiple`, `upsert_multiple`, `bulk_delete`), `dataverse_delete_file`, strict inbound auth and session eviction for HTTP, salted token-cache key, annotations on every tool, dependency audit clean | <Status kind="done">Released</Status> |
| 0.7.10 | 2026-10-13 | MCP Registry publication fix | <Status kind="done">Released</Status> |
| 0.7.9 | 2026-10-10 | Startup crash fix on clean `npx` installs ([#5](https://github.com/codeurali/mcp-dataverse/issues/5)) | <Status kind="done">Released</Status> |
| 0.7.7 | 2026-07-21 | `npx mcp-dataverse update` command | <Status kind="done">Released</Status> |
| 0.7.6 | 2026-07-21 | `dataverse_create_web_resource`, `dataverse_set_table_icon`, `iconVectorName` on `create_table`; five MCP Apps (table browser, FetchXML workbench, plugin trace viewer, schema explorer, RBAC inspector) | <Status kind="done">Released</Status> |
| 0.7.5 | 2026-04-14 | Four regression fixes on `check_record_access`, `merge_records`, `create_relationship` | <Status kind="done">Released</Status> |
| 0.7.0 | 2026-04-12 | `create_table`, `create_relationship`, record-level access (`check_record_access`, `grant_access`, `revoke_access`), `merge_records` | <Status kind="done">Released</Status> |
| 0.6.0 | 2026-04-12 | Four MCP resources and five MCP prompts | <Status kind="done">Released</Status> |
| 0.5.0 | 2026-03-24 | Client credentials, managed identity, Entra JWT validation for inbound HTTP | <Status kind="done">Released</Status> |
| 0.4.x | 2026-03-05 to 2026-03-08 | Streamable HTTP transport, attribute CRUD (`create_attribute`, `update_attribute`, `delete_attribute`, lookup columns), consistent parameter naming, `errorCategory` in error responses, Web API audit fixes | <Status kind="done">Released</Status> |

Also available today: FetchXML auto-pagination (`fetchAll=true` on `dataverse_execute_fetchxml`, cookie paging up to 100 pages or 50,000 records).

---

## Planned

| Item | Status |
| :--- | :----- |
| Global option set CRUD: create, update and delete shared option sets (read tools already exist) | <Status kind="planned">Planned</Status> |
| Alternate key CRUD: define and manage entity keys for upsert scenarios (read tool already exists) | <Status kind="planned">Planned</Status> |
| Native credential storage (Windows DPAPI, macOS Keychain) | <Status kind="planned">Planned</Status> |

## Under consideration

Not scheduled. Solution tooling beyond list, export and import (adding components to a solution, patches, comparing two environments) is not covered today. If you need it, say so in an [issue](https://github.com/codeurali/mcp-dataverse/issues).

---

## Feature requests

Have an idea? [Open an issue](https://github.com/codeurali/mcp-dataverse/issues) with the `enhancement` label.
