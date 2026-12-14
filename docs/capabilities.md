---
title: Capabilities
description: Full reference of all 163 MCP Dataverse tools, 4 resource types, and guided workflow templates.
---

# Full Capabilities Reference

> **Version**: 0.8.0 | **API Version**: Dataverse Web API v9.2 | **Transport**: stdio · Streamable HTTP

163 tools (144 core and 19 MCP App bridge tools) · 4 resources · 5 prompts across 48 categories.

The table below is generated from the tool registry. For every tool's parameters, safety hints and an example request, see the [complete reference on GitHub](https://github.com/codeurali/mcp-dataverse/blob/master/CAPABILITIES.md); for worked examples, see the [Use Cases](/use-cases) section.

---

## Tool Summary

<!-- BEGIN GENERATED:summary-table -->
| # | Category | Count | Tools |
| :-- | :------- | :---- | :---- |
| 1 | **Auth** | 1 | `whoami` |
| 2 | **Metadata** | 9 | `list_tables`, `get_table_metadata`, `get_relationships`, `list_global_option_sets`, `get_option_set`, `get_entity_key`, `get_attribute_option_set`, `resolve_entity_name`, `update_entity` |
| 3 | **Query** | 3 | `query`, `execute_fetchxml`, `retrieve_multiple_with_paging` |
| 4 | **CRUD** | 6 | `get`, `create`, `update`, `delete`, `upsert`, `assign` |
| 5 | **Relations** | 4 | `associate`, `associate_bulk`, `disassociate`, `query_associations` |
| 6 | **Actions & Functions** | 7 | `execute_action`, `execute_function`, `execute_bound_action`, `execute_bound_function`, `list_dependencies`, `retrieve_dependencies_for_delete`, `analyze_impact` |
| 7 | **Batch** | 1 | `batch_execute` |
| 8 | **Bulk operations** | 9 | `create_multiple`, `update_multiple`, `upsert_multiple`, `preview_bulk_delete`, `bulk_delete`, `preview_write`, `preview_data_fix`, `apply_data_fix`, `undo_data_fix` |
| 9 | **Change Tracking** | 1 | `change_detection` |
| 10 | **Solutions** | 9 | `list_solutions`, `list_solution_components`, `export_solution`, `preview_solution_import`, `import_solution`, `get_async_operation`, `publish_customizations`, `create_sitemap`, `check_solution_deployment` |
| 11 | **Impersonation** | 1 | `impersonate` |
| 12 | **Customization** | 4 | `list_custom_actions`, `list_plugin_steps`, `set_workflow_state`, `list_connection_references` |
| 13 | **Environment** | 4 | `get_environment_variable`, `set_environment_variable`, `create_environment_variable`, `environment_capabilities` |
| 14 | **Trace** | 2 | `get_plugin_trace_logs`, `get_workflow_trace_logs` |
| 15 | **Search** | 1 | `search` |
| 16 | **Audit** | 1 | `get_audit_log` |
| 17 | **Quality** | 1 | `detect_duplicates` |
| 18 | **Annotations** | 2 | `get_annotations`, `create_annotation` |
| 19 | **Users** | 2 | `list_users`, `get_user_roles` |
| 20 | **RBAC** | 8 | `list_roles`, `assign_role_to_user`, `remove_role_from_user`, `assign_role_to_team`, `get_role_privileges`, `add_role_privileges`, `replace_role_privileges`, `compare_effective_rights` |
| 21 | **Views** | 1 | `list_views` |
| 22 | **Files** | 3 | `upload_file_column`, `download_file_column`, `delete_file` |
| 23 | **Org** | 2 | `list_business_units`, `list_teams` |
| 24 | **Workflows & Guides** | 4 | `list_workflows`, `get_workflow`, `list_guides`, `get_guide` |
| 25 | **Automation health** | 1 | `check_automation_health` |
| 26 | **Assistance** | 2 | `suggest_tools`, `list_tool_tags` |
| 27 | **Attributes** | 4 | `create_attribute`, `update_attribute`, `delete_attribute`, `create_lookup_attribute` |
| 28 | **Schema (write)** | 2 | `create_table`, `create_relationship` |
| 29 | **Record Access** | 5 | `check_record_access`, `grant_access`, `revoke_access`, `merge_records`, `diagnose_record_access` |
| 30 | **Security Audit** | 1 | `audit_environment_security` |
| 31 | **Data Quality** | 1 | `data_quality_report` |
| 32 | **Adoption Dashboard** | 1 | `adoption_dashboard` |
| 33 | **Record Timeline** | 1 | `record_timeline` |
| 34 | **Visibility Matrix** | 1 | `visibility_matrix` |
| 35 | **Acceptance Run** | 4 | `validate_acceptance_script`, `run_acceptance_step`, `acceptance_report`, `cleanup_acceptance_run` |
| 36 | **Operation Pipeline** | 1 | `explain_operation_pipeline` |
| 37 | **Data Dictionary** | 1 | `build_data_dictionary` |
| 38 | **Web Resources & Table Icons** | 2 | `create_web_resource`, `set_table_icon` |
| 39 | **Environment settings** | 3 | `review_environment_settings`, `preview_environment_change`, `apply_environment_change` |
| 40 | **Migration window** | 4 | `preview_migration_window`, `open_migration_window`, `close_migration_window`, `migration_window_status` |
| 41 | **Spreadsheet import** | 3 | `preview_import`, `apply_import`, `undo_import` |
| 42 | **Guided record entry** | 3 | `describe_entry_form`, `preview_record_entry`, `create_entry` |
| 43 | **Access assignment** | 3 | `preview_access_assignment`, `apply_access_assignment`, `undo_access_assignment` |
| 44 | **Environment cleanup** | 3 | `scan_environment_cleanup`, `preview_cleanup`, `apply_cleanup` |
| 45 | **Personal data map** | 1 | `map_personal_data` |
| 46 | **Test data** | 4 | `preview_test_data`, `apply_test_data`, `preview_purge_test_data`, `purge_test_data` |
| 47 | **Config snapshot and diff** | 3 | `take_config_snapshot`, `compare_config_snapshots`, `list_config_snapshots` |
| 48 | **Customer space** | 4 | `customer_list_records`, `customer_get_record`, `customer_preview_update`, `customer_apply_update` |
| | **Total (core)** | **144** | |
<!-- END GENERATED:summary-table -->

All tool names are prefixed with `dataverse_` (e.g., `dataverse_query`, `dataverse_create`).

On top of the <!--sync:core-->144<!--/sync--> core tools, <!--sync:app-->19<!--/sync--> bridge tools serve five interactive MCP Apps: table browser, FetchXML workbench, plugin trace viewer, schema explorer and RBAC inspector. They are called by the app interfaces rather than by the agent directly, and they return machine-facing JSON.

---

## Architecture Overview

<ArchitectureTree />

All tool handlers validate inputs with **Zod** before calling the Dataverse Web API. Auth tokens are cached and refreshed proactively; transient errors (429, 503, 504) are retried with exponential backoff.

---

## MCP Resources

Four read-only MCP resources provide direct contextual data to AI clients that support the MCP Resources spec (Claude Desktop, Cursor). Each returns JSON or plain text without requiring a tool call.

| URI                                              | Type     | MIME Type          | Description                                                  |
| :----------------------------------------------- | :------- | :----------------- | :----------------------------------------------------------- |
| `dataverse://tables`                             | Static   | `application/json` | Lists all tables in the environment (LogicalName, DisplayName, EntitySetName) |
| `dataverse://server/instructions`                | Static   | `text/plain`       | Agent best practices and tool usage guidelines               |
| `dataverse://tables/{tableName}/schema`          | Template | `application/json` | All columns, types, requirement levels, and constraints for a table |
| `dataverse://tables/{tableName}/relationships`   | Template | `application/json` | All 1:N, N:1, and N:N relationships for a table              |

> **Client support:** Resource support varies by client. Claude Desktop and Cursor load them directly. If your client does not, use `dataverse_list_tables` + `dataverse_get_table_metadata` as substitutes.

---

## MCP Prompts

Five built-in prompt templates guide AI agents through complex multi-step Dataverse workflows. Each prompt composes tools in a recommended sequence and returns a structured report.

| Prompt name           | Required args              | Optional args                            | Purpose                                         |
| :-------------------- | :------------------------- | :--------------------------------------- | :---------------------------------------------- |
| `analyze-org-health`  | _(none)_                   | _(none)_                                 | Full org health: table count, roles, workflows summary |
| `data-quality-check`  | `tableName`                | `sampleSize` (default: `50`, max: `500`) | Nullity rates, duplicate detection, completeness score |
| `schema-review`       | `tableName`                | _(none)_                                 | Schema best practices for naming, types, relations, views |
| `security-audit`      | _(none)_                   | _(none)_                                 | Over-privileged users, empty teams, orphaned role assignments |
| `analyze-workflow`    | _(none)_                   | `workflowName` (substring filter), `statusFilter` (`active`/`inactive`/`all`, default: `active`) | Workflow health, error rates, ownership |

---

## Key Features

### Structured Outputs

Every core tool returns a consistent structure, as text and as MCP `structuredContent`:

```json
{
  "summary": "Human-readable summary of the result",
  "data": {},
  "suggestions": ["Next steps the AI agent can take"]
}
```

When an error has a well-known root cause, tools also include an `errorCategory` field to enable programmatic error handling:

| Value             | Meaning                                                |
| :---------------- | :----------------------------------------------------- |
| `ENV_LIMITATION`  | Feature not enabled or unavailable in this environment |
| `PERMISSIONS`     | Insufficient privileges for the operation              |
| `SCHEMA_MISMATCH` | Input conflicts with the table’s metadata schema       |

### Guardrails

- **Explicit confirmation:** <!--sync:confirm-->14<!--/sync--> tools (record and association deletion, role and privilege changes, column and table changes, record merging) require `confirm: true`. <!--sync:destructive-->15<!--/sync--> tools declare `destructiveHint: true`.
- **Read-only mode:** `MCP_READ_ONLY=true` exposes only the <!--sync:readOnly-->105<!--/sync--> read-only tools and refuses every other call.
- **Query guardrails** warn about missing `$select`, missing `$filter`, and large result sets
- **RBAC operations** are idempotent: assigning an already-assigned role returns `"already_assigned"` instead of an error

See [Security and guardrails](/security) for the full list and for what is not protected.

### ETag Support

`dataverse_update` accepts an optional `etag` parameter for optimistic concurrency control. When provided, the update only succeeds if the record hasn't been modified since the ETag was obtained.

### Impersonation

Any tool can be executed on behalf of another user via `dataverse_impersonate`, using the `MSCRMCallerId` header. Requires `prvActOnBehalfOfAnotherUser` privilege.

---

## Error Handling & Retry

| Status              | Behavior                                  | Attempts                 |
| :------------------ | :---------------------------------------- | :----------------------- |
| **401**             | Invalidate token, retry with fresh token  | 1                        |
| **429 / 503 / 504** | Exponential backoff (2^attempt × 1000 ms) | `maxRetries` (default 3) |
| **Other**           | Throw immediately with actionable message | 0                        |

---

## Security

| Feature               | Details                                                 |
| :-------------------- | :------------------------------------------------------ |
| Token encryption      | AES-256-GCM cached credentials at `~/.mcp-dataverse/`   |
| OData injection       | `esc()` utility for single-quote escaping               |
| File column safety    | `columnName` validated against `/^[a-zA-Z0-9_]+$/`      |
| Impersonation cleanup | `MSCRMCallerId` cleaned in `finally` block              |
| Tool output           | Tokens and secrets are not written to tool responses; Dataverse error text is passed through as returned |

---

## Limitations

| Area                   | Limitation                                                                             |
| :--------------------- | :------------------------------------------------------------------------------------- |
| **Transport**          | stdio (default) and HTTP. Server must be spawned or run as HTTP service.               |
| **Single environment** | One Dataverse environment per server instance                                          |
| **No streaming**       | Responses are complete JSON; large result sets may exceed AI context limits            |
| **`$top` max**         | `dataverse_query` caps at 5 000 per call; use `retrieve_multiple_with_paging` for more |
| **Paging max**         | `retrieve_multiple_with_paging` caps at 50 000 records                                 |
| **Batch max**          | 1 000 operations per `$batch` request                                                  |
| **No `$<Content-ID>`** | Cross-referencing created entities within a changeset not supported                    |
| **Token expiry**       | Refresh tokens expire after ~90 days of inactivity                                     |

For the complete technical reference with parameter tables, see [CAPABILITIES.md on GitHub](https://github.com/codeurali/mcp-dataverse/blob/master/CAPABILITIES.md).
