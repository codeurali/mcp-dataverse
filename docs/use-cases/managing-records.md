---
title: Managing Records
description: Create, update, delete, upsert, and link Dataverse records with MCP tools.
---

# Managing Records

With the default tool list, each request on this page is the `arguments` of `dataverse_call_read`, `dataverse_call_write` or `dataverse_call_delete`.

Tools for creating, updating, deleting, and linking Dataverse records.

## Creating Records — `dataverse_create`

Creates a new record and returns the GUID.

> **Tip**: Use [`dataverse_get_table_metadata`](inspecting-schema.md) first to confirm required fields and correct logical names.

### Example: Create a contact

```json
{
  "entitySetName": "contacts",
  "data": {
    "firstname": "Jane",
    "lastname": "Doe",
    "emailaddress1": "jane.doe@contoso.com",
    "parentcustomerid_account@odata.bind": "/accounts(00000000-0000-0000-0000-000000000001)"
  }
}
```

> To set a lookup, write `"<navigation property>@odata.bind": "/<set>(<guid>)"`. [`dataverse_get_relationships`](inspecting-schema.md) gives the navigation property name.

**Response:**

```json
{
  "summary": "Created record abc12345-... in contacts",
  "data": { "id": "abc12345-...", "message": "Record created successfully" },
  "suggestions": [
    "Use dataverse_get to retrieve the full record",
    "Use dataverse_associate to link related records"
  ]
}
```

---

## Updating Records — `dataverse_update`

Updates an existing record using **PATCH semantics** — only the fields you provide are changed.

### Example: Update a contact's email

```json
{
  "entitySetName": "contacts",
  "id": "abc12345-0000-0000-0000-000000000001",
  "data": {
    "emailaddress1": "jane.new@contoso.com"
  }
}
```

### Optimistic concurrency with etag

Prevent lost updates by passing the `etag` from a prior `dataverse_get`:

```json
{
  "entitySetName": "contacts",
  "id": "abc12345-0000-0000-0000-000000000001",
  "data": { "telephone1": "+1-555-0199" },
  "etag": "W/\"12345678\""
}
```

If the record was modified by someone else since the GET, the update fails with a `412 Precondition Failed` error instead of silently overwriting.

---

## Upserting with Alternate Keys — `dataverse_upsert`

Create-or-update a record without knowing its GUID — match by alternate key instead.

> Use [`dataverse_get_entity_key`](inspecting-schema.md#alternate-keys-—-dataverse-get-entity-key) to discover available keys.

### Example: Upsert by single alternate key

```json
{
  "entitySetName": "accounts",
  "alternateKey": "new_accountnumber",
  "alternateKeyValue": "ACC-2025-001",
  "data": {
    "name": "Contoso Ltd",
    "revenue": 5000000
  }
}
```

### Example: Compound alternate key

```json
{
  "entitySetName": "new_projects",
  "alternateKeys": { "new_projectcode": "PRJ-100", "new_region": "EMEA" },
  "data": { "new_status": 1 }
}
```

### Mode control

| Mode                 | Behavior                                |
| -------------------- | --------------------------------------- |
| `"upsert"` (default) | Creates if not found, updates if exists |
| `"createOnly"`       | Fails if the record already exists      |
| `"updateOnly"`       | Fails if the record does not exist      |

---

## Deleting Records — `dataverse_delete`

Permanently deletes a record. **Irreversible.** With the default tool list it runs through `dataverse_call_delete`, which returns the exact list first. A client with an approval window asks you (its box starts ticked); without one, the agent can send the token back by itself. `confirm: true` is also required.

```json
{
  "entitySetName": "contacts",
  "id": "abc12345-0000-0000-0000-000000000001",
  "confirm": true
}
```

If `confirm` is omitted or `false`, the server returns a safety message without deleting.

---

## Associating N:N Relationships — `dataverse_associate`

Links two records via a named relationship. Use [`dataverse_get_relationships`](inspecting-schema.md#exploring-relationships-—-dataverse-get-relationships) to find the `relationshipName`.

```json
{
  "entitySetName": "contacts",
  "id": "abc12345-...",
  "relationshipName": "contactleads_association",
  "relatedEntitySetName": "leads",
  "relatedId": "def67890-..."
}
```

## Disassociating Relationships — `dataverse_disassociate`

Removes a link between two records. It needs `confirm: true` and, with the default tool list, runs through `dataverse_call_delete`.

```json
{
  "entitySetName": "contacts",
  "id": "abc12345-...",
  "relationshipName": "contactleads_association",
  "relatedEntitySetName": "leads",
  "relatedId": "def67890-...",
  "confirm": true
}
```

---

## Bulk Operations — `dataverse_create_multiple`, `update_multiple`, `upsert_multiple`, `bulk_delete`

For many records of one table, the bulk tools use Dataverse's `CreateMultiple`, `UpdateMultiple` and `UpsertMultiple` messages instead of one request per record. Each call takes 1 to 1,000 records of one table, and on a standard table the whole call rolls back if any record fails. [Elastic tables](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/bulk-operations) have no transaction: a call can partly succeed, so check which records were written. Use them instead of `dataverse_batch_execute` when every record is the same kind of operation on the same table. The table must support the message: custom tables and many standard tables do, so try a small call first.

### Example: Create contacts

```json
{
  "entitySetName": "contacts",
  "logicalName": "contact",
  "records": [
    { "firstname": "Ada", "lastname": "Lovelace" },
    { "firstname": "Grace", "lastname": "Hopper" }
  ]
}
```

The result lists the new ids in the order of the input.

### Example: Update records

`update_multiple` changes only the columns you supply. Each record gives its GUID and the columns to change.

```json
{
  "entitySetName": "contacts",
  "logicalName": "contact",
  "records": [
    { "id": "00000000-0000-0000-0000-000000000001", "data": { "jobtitle": "Engineer" } },
    { "id": "00000000-0000-0000-0000-000000000002", "data": { "jobtitle": "Admiral" } }
  ]
}
```

### Example: Upsert by alternate key

`upsert_multiple` matches each record by `id` or by `alternateKey`. The service does not report which records were created and which were updated, and a duplicate key within one call is rejected.

```json
{
  "entitySetName": "accounts",
  "logicalName": "account",
  "records": [
    { "alternateKey": { "accountnumber": "A-100" }, "data": { "name": "Contoso" } }
  ]
}
```

### Delete a set of records

`dataverse_bulk_delete` submits a Dataverse bulk delete job for every record matching a filter and returns the job id. It is destructive and asynchronous: records deleted before a failure stay deleted. A query with no condition would delete the whole table and is refused unless you pass `allowUnfiltered=true`. Run the same filter through `dataverse_query` first and confirm the count.

```json
{
  "entityName": "account",
  "conditions": [
    { "attributeName": "name", "operator": "BeginsWith", "values": ["ZZ"] }
  ]
}
```

### Bypassing custom logic

The three `*_multiple` tools accept an opt-in `bypassCustomLogic` (`CustomSync`, `CustomAsync` or `CustomSync,CustomAsync`) that stops custom plug-ins and workflows running for those records. It needs the `prvBypassCustomBusinessLogic` privilege, is off by default, and should be used only when the data is known to be valid and the user asked for it.

---

## Batch Operations — `dataverse_batch_execute`

Executes up to 1000 operations in a single HTTP `$batch` request.

### Example: Bulk create contacts

```json
{
  "requests": [
    {
      "method": "POST",
      "url": "contacts",
      "body": { "firstname": "Alice", "lastname": "Smith" }
    },
    {
      "method": "POST",
      "url": "contacts",
      "body": { "firstname": "Bob", "lastname": "Jones" }
    },
    {
      "method": "POST",
      "url": "contacts",
      "body": { "firstname": "Carol", "lastname": "Lee" }
    }
  ],
  "useChangeset": true
}
```

With `useChangeset: true` the writes form one transaction on standard tables: if one fails, all are rolled back. Elastic tables have no transaction.

**Response:**

```json
{
  "summary": "Batch executed: 3/3 operations succeeded",
  "data": { "results": [], "count": 3 },
  "suggestions": [
    "Use batch for bulk create/update operations to reduce HTTP round-trips"
  ]
}
```

### Mixed operations

A batch that contains a `DELETE` runs through `dataverse_call_delete`.

```json
{
  "requests": [
    { "method": "GET", "url": "accounts?$select=name&$top=1" },
    {
      "method": "PATCH",
      "url": "contacts(abc12345-...)",
      "body": { "jobtitle": "Manager" }
    },
    { "method": "DELETE", "url": "tasks(def67890-...)" }
  ]
}
```

> GET requests are excluded from changesets. Only POST, PATCH and DELETE go into the changeset, which is one transaction on standard tables only.

---

## Assigning Records — `dataverse_assign`

Changes the owner of a record to a different user or team.

```json
{
  "entitySetName": "accounts",
  "id": "abc12345-...",
  "ownerType": "systemuser",
  "ownerId": "user-guid-here"
}
```

To assign to a team:

```json
{
  "ownerType": "team",
  "ownerId": "team-guid-here"
}
```

---

## Related

- [Inspecting schema](inspecting-schema.md) — confirm field names and types before writing
- [Querying data](querying-data.md) — read data after creating or updating
- [Delta sync](delta-sync.md) — detect changes after modifications
