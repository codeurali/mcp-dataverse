---
title: Solutions and customizations
description: List, export and import solutions, publish customizations, inspect plugins and custom actions, and manage environment variables and workflow state in Dataverse.
---

# Solutions and customizations

With the default tool list, each request on this page is the `arguments` of `dataverse_call_read`, `dataverse_call_write` or `dataverse_call_delete`.

Tools for listing, exporting and importing solutions, publishing customizations, inspecting plugin steps and custom actions, and managing workflows and environment variables.

## Solutions: list, export, import

These tools cover the first steps of a solution lifecycle. They do not add components to a solution, create patches or compare two environments.

### List solutions — `dataverse_list_solutions`

Find a solution's unique name, version, managed flag and publisher. Hidden system solutions are left out unless you ask for them.

```json
{ "managed": "unmanaged", "publisher": "contoso" }
```

### See what a solution contains — `dataverse_list_solution_components`

Returns the components with their type resolved to a readable name and a count per type. Narrow with a numeric `componentType` (1 is Entity, 29 is Workflow).

```json
{ "solutionName": "SalesExtensions", "componentType": 1 }
```

### Export — `dataverse_export_solution`

Starts an asynchronous export (managed or unmanaged) and waits up to `waitSeconds` for it. Nothing is written to disk. The zip comes back inline only when `includeData` is `true` and the file is small (about 700 KB of base64); otherwise you get the job identifiers and the size. If the job outlives the wait, poll it with `dataverse_get_async_operation` and call the tool again with the returned `exportJobId`. Publish customizations first so the export contains your latest changes.

```json
{ "solutionName": "SalesExtensions", "managed": false, "waitSeconds": 60 }
```

### Import — `dataverse_import_solution`

Imports a base64-encoded solution zip with `ImportSolutionAsync` and returns at once with an `asyncOperationId` and an `importJobId`. Follow progress with `dataverse_get_async_operation`, passing both identifiers, and check the result before publishing. The tool is marked destructive because `overwriteUnmanagedCustomizations=true` overwrites unmanaged layers and cannot be undone: leave it `false` unless you know the target has nothing to keep. Use `holdingSolution=true` to stage an upgrade, and `componentParameters` to set environment variable values and connection references during the import. Read-only mode hides this tool.

```json
{ "customizationFile": "<base64 of the .zip>", "overwriteUnmanagedCustomizations": false, "publishWorkflows": true }
```

### Follow a job — `dataverse_get_async_operation`

Reads an asynchronous operation (system job) by id: state, status, message, error code and timestamps. Pass `importJobId` as well to include the import percentage and result. Poll every few seconds, not in a tight loop.

```json
{ "asyncOperationId": "00000000-0000-0000-0000-000000000000", "importJobId": "11111111-1111-1111-1111-111111111111" }
```

---

## Customizations

## Publishing Customizations — `dataverse_publish_customizations`

Publishes unpublished customizations — equivalent to clicking **Publish All** in the Power Apps maker portal.

### Publish all pending customizations

```json
{}
```

### Publish specific components only

```json
{
  "components": {
    "entities": ["account", "contact"],
    "webResources": ["new_/scripts/main.js"],
    "optionSets": ["new_projectstatus"]
  }
}
```

> **Warning**: Publishing all customizations can take 30–120 seconds in large environments.

---

## Custom Actions — `dataverse_list_custom_actions`

Lists the environment's public Custom APIs and its custom process actions.

```json
{
  "top": 50,
  "nameFilter": "contoso"
}
```

The result has `total`, `counts` and `messages`. Every message has `id`, `kind` (`custom-api` or `custom-action`), `name`, `displayName`, `boundEntity` (`null` when global) and `isCustomizable`. A Custom API adds `executePrivilege` and `isFunction`; a custom action adds `isActivated`. The `name` of a custom action is not always the message name to call. `top` applies to each kind.

---

## Plugin Steps — `dataverse_list_plugin_steps`

Lists plugin step registrations, showing what custom logic fires on Dataverse operations.

### Example: All active plugin steps for the account table

```json
{
  "entityLogicalName": "account",
  "activeOnly": true,
  "top": 100
}
```

**Response includes:**

| Field           | Description                                                  |
| --------------- | ------------------------------------------------------------ |
| Plugin assembly | The DLL containing the logic                                 |
| Message         | Create, Update, Delete, etc.                                 |
| Stage           | Pre-validation (10), Pre-operation (20), Post-operation (40) |
| Mode            | Synchronous (0) or Asynchronous (1)                          |
| State           | Enabled or Disabled                                          |

---

## Environment Variables

### Get a variable — `dataverse_get_environment_variable`

```json
{
  "schemaName": "new_ApiEndpoint"
}
```

**Response:**

```json
{
  "summary": "Environment variable 'new_ApiEndpoint': String = https://api-prod.example.com",
  "data": {
    "schemaName": "new_ApiEndpoint",
    "displayName": "API Endpoint",
    "type": 100000000,
    "typeName": "String",
    "defaultValue": "https://api.example.com",
    "currentValue": "https://api-prod.example.com",
    "effectiveValue": "https://api-prod.example.com"
  },
  "suggestions": []
}
```

### Set a variable — `dataverse_set_environment_variable`

```json
{
  "schemaName": "new_ApiEndpoint",
  "value": "https://api-staging.example.com"
}
```

If a value record exists, it is updated. Otherwise, a new value record is created.

---

## Workflow State Management — `dataverse_set_workflow_state`

Activate or deactivate a classic workflow, real-time workflow, or action.

### Activate a workflow

```json
{
  "workflowId": "abc12345-0000-0000-0000-000000000001",
  "activate": true
}
```

### Deactivate a workflow

```json
{
  "workflowId": "abc12345-0000-0000-0000-000000000001",
  "activate": false
}
```

---

## Typical Workflow

1. **`dataverse_list_plugin_steps`**: check registered plugins
2. **`dataverse_list_custom_actions`**: discover available actions
3. Make changes to schema or records
4. **`dataverse_publish_customizations`**: publish your changes

---

## Related

- [Inspecting schema](inspecting-schema.md) — explore table metadata
- [Managing records](managing-records.md) — CRUD operations after inspecting customizations
