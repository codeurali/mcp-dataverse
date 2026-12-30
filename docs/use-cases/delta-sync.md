---
title: Delta Sync
description: Incremental Dataverse synchronization using change tracking and delta queries.
---

# Delta Sync

With the default tool list, each request on this page is the `arguments` of `dataverse_call_read`, `dataverse_call_write` or `dataverse_call_delete`.

Incremental data synchronization using Dataverse change tracking.

## Overview

The `dataverse_change_detection` tool uses Dataverse's built-in change tracking (delta queries) to detect new, modified, and deleted records since a previous sync point. This avoids re-querying entire tables on every sync cycle.

> **Prerequisite**: Change tracking must be enabled on the target table in Dataverse settings (**Tables → Properties → Track changes**).

---

## Initial Sync

On the first call, pass `deltaToken: null` to get an initial snapshot and receive a token for future calls.

```json
{
  "entitySetName": "accounts",
  "deltaToken": null,
  "select": ["name", "revenue", "modifiedon"]
}
```

**Response:**

```json
{
  "summary": "150 changed records detected",
  "data": {
    "newAndModified": [
      {
        "accountid": "abc12345-...",
        "name": "Contoso Ltd",
        "revenue": 5000000,
        "modifiedon": "2025-06-15T10:30:00Z"
      }
    ],
    "deleted": [],
    "nextDeltaToken": "8;pagingcookie=..."
  },
  "suggestions": [
    "Store the returned deltaToken for subsequent incremental sync"
  ]
}
```

One call reads one page, and the tool cannot fetch the next one. A table larger than one page therefore gives no token: `nextDeltaToken` is `null`, you have only the first page, and this tool cannot sync that table.

---

## Incremental Sync

Pass the stored `deltaToken` to retrieve only changes since the last sync:

```json
{
  "entitySetName": "accounts",
  "deltaToken": "8;pagingcookie=...",
  "select": ["name", "revenue", "modifiedon"]
}
```

**Response:**

```json
{
  "summary": "3 changed records detected",
  "data": {
    "newAndModified": [
      {
        "accountid": "def67890-...",
        "name": "Fabrikam Inc",
        "revenue": 3000000,
        "modifiedon": "2025-06-16T14:20:00Z"
      }
    ],
    "deleted": [{ "id": "old11111-..." }],
    "nextDeltaToken": "8;pagingcookie=...updated..."
  },
  "suggestions": [
    "Store the returned deltaToken for subsequent incremental sync"
  ]
}
```

Fields in the response:

| Field            | Description                                     |
| ---------------- | ----------------------------------------------- |
| `newAndModified` | Records created or updated since the last token |
| `deleted`        | `{"id": ...}` for each record deleted since then |
| `nextDeltaToken` | Token for the next incremental call             |

---

## Best Practices

### Always specify `$select`

```json
{
  "entitySetName": "contacts",
  "deltaToken": "...",
  "select": ["fullname", "emailaddress1", "modifiedon"]
}
```

Limiting columns keeps payloads small, especially for tables with many fields.

### Store tokens persistently

The `deltaToken` is your sync bookmark. Store it in a database, file, or environment variable between sync runs. If lost, you must re-do an initial sync (`deltaToken: null`).

### Handle deletions

Each entry of `deleted` is `{"id": ...}` and nothing else. Your sync logic should remove or mark these records as deleted in your target system.

### Recurring sync pattern

A typical integration loop:

1. **First run**: call with `deltaToken: null` → process the records → store `nextDeltaToken` if it is not `null`
2. **Each subsequent run**: call with stored token → process changes → update stored token
3. **On error**: retry with the same token (the call is idempotent)
4. **Token expired**: by default changes are returned only if the last token is at most **seven days** old ([Microsoft Learn](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/use-change-tracking-synchronize-data-external-systems)). An administrator can change this with the organization's `ExpireChangeTrackingInDays` setting. Past that, Dataverse returns an error: fall back to a full initial sync. Synchronize more often than the setting, for example daily

### Combine with batch for writes

When syncing changes to another system, use [`dataverse_batch_execute`](managing-records.md#batch-operations-—-dataverse-batch-execute) to push multiple updates efficiently.

---

## Limitations

| Limitation                              | Detail                                                     |
| --------------------------------------- | ---------------------------------------------------------- |
| Table must have change tracking enabled | Enable in Dataverse table properties                       |
| Token expiry                            | Seven days by default (`ExpireChangeTrackingInDays`)       |
| No field-level change detail            | You get the full record, not which specific fields changed |
| Deleted records                         | Only `{"id": ...}` is returned                |

---

## Related

- [Querying data](querying-data.md) — for ad-hoc reads outside sync patterns
- [Managing records](managing-records.md) — write changes detected by sync
- [Inspecting schema](inspecting-schema.md) — verify table supports change tracking
