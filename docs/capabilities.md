---
title: Capabilities
description: Full reference of all 163 MCP Dataverse tools, 4 resource types, and guided workflow templates.
---

# Full Capabilities Reference

> **Version**: 0.9.5 | **API Version**: Dataverse Web API v9.2 | **Transport**: stdio · Streamable HTTP

163 tools (144 core and 19 MCP App bridge tools) · 4 resources · 5 prompts across 48 categories.

By default your agent sees six of them: `dataverse_find_tools`, `dataverse_call_read`, `dataverse_call_write`, `dataverse_call_delete`, `dataverse_run_script` and `dataverse_open_app`. It finds the others with the first and runs them through the call tools. `MCP_TOOLSET=all` lists every tool by name.

For every tool's parameters, safety hints and an example request, see the [reference on GitHub](https://github.com/codeurali/mcp-dataverse/blob/master/CAPABILITIES.md); for worked examples, see the [Use Cases](/use-cases) section.

## Which number is which

| Number | What it counts |
| --- | --- |
| 6 | Front tools your agent sees by default (the server lists a seventh that only the MCP Apps use) |
| 149 | Tools your agent can use through them: 91 read, 42 create or change, 16 delete, remove or overwrite |
| 145 | Of those, available with the default setup: 4 need the [customer profile](/customer-safe-deployment) |
| 14 | Tools that only the MCP App screens call |
| 163 | All tools defined: 149 + 14. The same total is 144 core and 19 MCP App bridge tools |

---

## Tool Summary

<!-- BEGIN GENERATED:summary-table -->
- **Auth**: `whoami`
- **Metadata**: `list_tables`, `get_table_metadata`, `get_relationships`, `list_global_option_sets`, `get_option_set`, `get_entity_key`, `get_attribute_option_set`, `resolve_entity_name`, `update_entity`
- **Query**: `query`, `execute_fetchxml`, `retrieve_multiple_with_paging`
- **CRUD**: `get`, `create`, `update`, `delete`, `upsert`, `assign`
- **Relations**: `associate`, `associate_bulk`, `disassociate`, `query_associations`
- **Actions & Functions**: `execute_action`, `execute_function`, `execute_bound_action`, `execute_bound_function`, `list_dependencies`, `retrieve_dependencies_for_delete`, `analyze_impact`
- **Batch**: `batch_execute`
- **Bulk operations**: `create_multiple`, `update_multiple`, `upsert_multiple`, `preview_bulk_delete`, `bulk_delete`, `preview_write`, `preview_data_fix`, `apply_data_fix`, `undo_data_fix`
- **Change Tracking**: `change_detection`
- **Solutions**: `list_solutions`, `list_solution_components`, `export_solution`, `preview_solution_import`, `import_solution`, `get_async_operation`, `publish_customizations`, `create_sitemap`, `check_solution_deployment`
- **Impersonation**: `impersonate`
- **Customization**: `list_custom_actions`, `list_plugin_steps`, `set_workflow_state`, `list_connection_references`
- **Environment**: `get_environment_variable`, `set_environment_variable`, `create_environment_variable`, `environment_capabilities`
- **Trace**: `get_plugin_trace_logs`, `get_workflow_trace_logs`
- **Search**: `search`
- **Audit**: `get_audit_log`
- **Quality**: `detect_duplicates`
- **Annotations**: `get_annotations`, `create_annotation`
- **Users**: `list_users`, `get_user_roles`
- **RBAC**: `list_roles`, `assign_role_to_user`, `remove_role_from_user`, `assign_role_to_team`, `get_role_privileges`, `add_role_privileges`, `replace_role_privileges`, `compare_effective_rights`
- **Views**: `list_views`
- **Files**: `upload_file_column`, `download_file_column`, `delete_file`
- **Org**: `list_business_units`, `list_teams`
- **Workflows & Guides**: `list_workflows`, `get_workflow`, `list_guides`, `get_guide`
- **Automation health**: `check_automation_health`
- **Assistance**: `suggest_tools`, `list_tool_tags`
- **Attributes**: `create_attribute`, `update_attribute`, `delete_attribute`, `create_lookup_attribute`
- **Schema (write)**: `create_table`, `create_relationship`
- **Record Access**: `check_record_access`, `grant_access`, `revoke_access`, `merge_records`, `diagnose_record_access`
- **Security Audit**: `audit_environment_security`
- **Data Quality**: `data_quality_report`
- **Adoption Dashboard**: `adoption_dashboard`
- **Record Timeline**: `record_timeline`
- **Visibility Matrix**: `visibility_matrix`
- **Acceptance Run**: `validate_acceptance_script`, `run_acceptance_step`, `acceptance_report`, `cleanup_acceptance_run`
- **Operation Pipeline**: `explain_operation_pipeline`
- **Data Dictionary**: `build_data_dictionary`
- **Web Resources & Table Icons**: `create_web_resource`, `set_table_icon`
- **Environment settings**: `review_environment_settings`, `preview_environment_change`, `apply_environment_change`
- **Migration window**: `preview_migration_window`, `open_migration_window`, `close_migration_window`, `migration_window_status`
- **Spreadsheet import**: `preview_import`, `apply_import`, `undo_import`
- **Guided record entry**: `describe_entry_form`, `preview_record_entry`, `create_entry`
- **Access assignment**: `preview_access_assignment`, `apply_access_assignment`, `undo_access_assignment`
- **Environment cleanup**: `scan_environment_cleanup`, `preview_cleanup`, `apply_cleanup`
- **Personal data map**: `map_personal_data`
- **Test data**: `preview_test_data`, `apply_test_data`, `preview_purge_test_data`, `purge_test_data`
- **Config snapshot and diff**: `take_config_snapshot`, `compare_config_snapshots`, `list_config_snapshots`
- **Customer space**: `customer_list_records`, `customer_get_record`, `customer_preview_update`, `customer_apply_update`

**144 core tools.**
<!-- END GENERATED:summary-table -->

All tool names are prefixed with `dataverse_` (e.g., `dataverse_query`, `dataverse_create`).

On top of the <!--sync:core-->144<!--/sync--> core tools, <!--sync:app-->19<!--/sync--> bridge tools open and serve the interactive MCP Apps, 29 of them in the package. They return JSON meant for the screens.

---

## Validation and retries

All tool handlers validate inputs with **Zod** before calling the Dataverse Web API. Auth tokens are cached and refreshed proactively; transient errors are retried with exponential backoff.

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

- **Explicit confirmation:** <!--sync:confirm-->14<!--/sync--> tools (record and association deletion, role and privilege changes, column and table changes, record merging) require `confirm: true`. <!--sync:destructive-->20<!--/sync--> tools declare `destructiveHint: true`.
- **Read-only mode:** `MCP_READ_ONLY=true` exposes only the <!--sync:readOnly-->105<!--/sync--> read-only tools and refuses every other call.
- **Query guardrails** warn about missing `$select`, missing `$filter`, and large result sets
- **RBAC operations** are idempotent: assigning an already-assigned role returns `"already_assigned"` instead of an error

See [Security and guardrails](/security) for the full list and for what is not protected.

### ETag Support

`dataverse_update` accepts an optional `etag` parameter for optimistic concurrency control. When provided, the update only succeeds if the record hasn't been modified since the ETag was obtained.

### Impersonation

`dataverse_impersonate` runs one tool call as another user. Your account needs the `prvActOnBehalfOfAnotherUser` privilege, and a System Administrator cannot be impersonated.

---

## Error Handling & Retry

| Status              | Behavior                                  | Attempts                 |
| :------------------ | :---------------------------------------- | :----------------------- |
| **401**             | Invalidate token, retry with fresh token  | 1                        |
| **429 / 503**       | Retried with exponential backoff, at most 30 s apart | `maxRetries` (default 3) |
| **504**             | Retried only when repeating the request is safe | `maxRetries` (default 3) |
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

For every parameter table, see [CAPABILITIES.md on GitHub](https://github.com/codeurali/mcp-dataverse/blob/master/CAPABILITIES.md).
