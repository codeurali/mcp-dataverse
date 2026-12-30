---
title: Customer-safe deployment
description: How to run MCP Dataverse for a customer user with the customer toolset - five tools, a scope that says which records are theirs and which columns they may change - and why the Dataverse security role of the identity stays the real boundary.
---

# Customer-safe deployment

Most of this server is built for the people who run a Dataverse environment. The **customer profile** is for a different case: a customer, or any person outside the team, who should look at their own records through an AI client and complete a few details, and nothing else. It is a narrow, closed set of tools that works from a scope you write once.

> **The Dataverse security role of the identity is the real boundary.** The customer profile narrows what this server offers and filters every query to the customer's own records. It does not replace Dataverse security. Whatever identity the server signs in with, Dataverse still decides what that identity can read and write, and a person who gets hold of those credentials is not limited by this profile. Give the identity a minimal custom security role (read and write on only the tables listed in the scope, at user or business unit depth) and treat the scope as a second line of defence, not the first.

## What the profile exposes

Set `MCP_TOOLSET=customer` (or `"toolset": "customer"` in `config.json`). The profile is exclusive: it cannot be combined with another profile, and the server refuses to start if you try.

| Tool | What it does for the customer |
| :--- | :--- |
| `dataverse_whoami` | Says who is signed in. |
| `dataverse_customer_list_records` | Lists the customer's own records of one allowed table, a page at a time, with an optional search by name. |
| `dataverse_customer_get_record` | Shows one of their records with the readable fields and the ones they may change. A record that is not theirs is reported as not found. |
| `dataverse_customer_preview_update` | Checks a change to the allowed fields (column rules, before and after) and returns a one-time confirmation token bound to that record and those values. Nothing is written. |
| `dataverse_customer_apply_update` | Saves a previewed change with its token. Refused for a record outside the scope or a column that is not changeable, even with a token. |

Nothing else is available: no other tool, no prompts, no resource templates, and a single MCP App, **My space**, that lists the records, shows one and offers a form for the editable fields in plain language. The server instructions sent to the AI client describe only these tools.

## The scope: `MCP_CUSTOMER_SCOPE`

The scope is written by you, never by the client. It is a JSON text in the environment variable `MCP_CUSTOMER_SCOPE`, or an object under `customerScope` in `config.json`. It is required when the toolset is `customer`, and it is validated at start-up: a problem is reported with its path (for example `tables.incident.editable`) and the server does not start.

| Key | Type | Rule |
| :-- | :--- | :--- |
| `contactId` | GUID | The customer's contact record. Give this **or** `contactEmail`, not both. Required when a table uses `contactColumns` or `self`. |
| `contactEmail` | e-mail | The contact is looked up by this address. |
| `tables` | object | From 1 to 10 tables, keyed by lowercase logical name (`incident`, `contact`). |

Each table accepts these keys (any other key is rejected):

| Key | Type | Meaning |
| :-- | :--- | :------ |
| `label` | text, up to 60 | The name shown to the customer ("Support requests"). |
| `owner` | boolean | A record is mine when the **owner** is the signed-in user. |
| `contactColumns` | up to 5 lookup columns | A record is mine when one of these lookups points to the customer's contact (for example `customerid`). |
| `self` | boolean | The record is the customer's own contact record. |
| `readable` | 1 to 30 columns | Columns the customer may see. |
| `editable` | up to 20 columns | Columns the customer may change. Must also be in `readable`. |

A table needs at least one of `owner`, `contactColumns` or `self`. The rules combine with "or". If no rule can be evaluated (for example a contact lookup while the contact is unknown), the table matches nothing: the customer sees no records rather than all of them.

These columns can never be editable, whatever you write: ownership (`ownerid`, `owninguser`, `owningteam`, `owningbusinessunit`), state (`statecode`, `statuscode`), audit (`createdby`, `createdon`, `modifiedby`, `modifiedon` and their "on behalf" forms), `versionnumber`, `transactioncurrencyid`, `overriddencreatedon` and `importsequencenumber`. A column listed in `contactColumns` cannot be editable either, because it defines which records are mine.

### Example

```json
{
  "contactId": "6f1c2a3e-8d4b-4f2a-9a57-3b0c1d2e4f60",
  "tables": {
    "incident": {
      "label": "Support requests",
      "contactColumns": ["customerid"],
      "readable": ["title", "ticketnumber", "statuscode", "description", "prioritycode"],
      "editable": ["description", "prioritycode"]
    },
    "contact": {
      "label": "My details",
      "self": true,
      "readable": ["fullname", "emailaddress1", "telephone1"],
      "editable": ["telephone1"]
    }
  }
}
```

As an environment variable in an MCP client configuration, the JSON goes in as one string:

```json
{
  "mcpServers": {
    "dataverse-customer": {
      "command": "npx",
      "args": ["-y", "mcp-dataverse"],
      "env": {
        "DATAVERSE_ENV_URL": "https://yourorg.crm.dynamics.com",
        "MCP_TOOLSET": "customer",
        "MCP_CUSTOMER_SCOPE": "{\"contactId\":\"6f1c2a3e-8d4b-4f2a-9a57-3b0c1d2e4f60\",\"tables\":{\"incident\":{\"contactColumns\":[\"customerid\"],\"readable\":[\"title\",\"description\"],\"editable\":[\"description\"]}}}"
      }
    }
  }
}
```

## How the server enforces it

- Every list is the table's "mine" condition **and-ed** with the request. A search or a page number can narrow it, never widen it.
- Reading one record is the same filter on that record's id. A record that exists but is not the customer's comes back as "not found in your space", so its existence is not revealed.
- An update re-checks that the record is in scope, accepts only columns listed in `editable`, and checks each value against the column definition (type, length, choices, required) before anything is written.
- The preview returns a confirmation token valid for 10 minutes and usable once, bound to the record and the exact values. Apply refuses a token for anything else.
- Table names, column names and ids from the client are checked against the scope or against a GUID pattern before they reach a request; a search text is escaped.

## What to know before you rely on it

- **The contact is configured, not derived from the signed-in user.** `contactId` or `contactEmail` is fixed in the configuration, so one configured server serves one customer. Run one server per customer, or sign in as an identity that only that customer can reach. Hosted mode shares one identity among all callers (see [Security and guardrails](/security)), so a shared hosted server must not be given a customer profile for several customers.
- **It is not a portal.** It does not create or delete records, it does not handle notes or attachments, and it offers no search across tables.
- **Server-side filtering is not row-level security.** The filter lives in this server. Dataverse security roles, business units and field security profiles are what protect the data if the server, its configuration or its credentials are misused.
- **There is no separate audit trail.** Switch on Dataverse auditing on the listed tables if you need to know what was changed and by which identity.
- **Record content is data.** Text in a record can contain instructions aimed at an agent; the server instructions tell the assistant to treat it as data, and the write path still needs the customer's confirmation, but review the scope with that in mind.

## Checklist for the person who deploys it

1. Create a dedicated identity and a custom security role limited to the tables in the scope, at the lowest depth that works. Do not use System Administrator.
2. List only the columns the customer needs in `readable`, and only the ones they should change in `editable`.
3. Set `MCP_TOOLSET=customer` and `MCP_CUSTOMER_SCOPE`; start the server and call `dataverse_whoami` and a list to see what the customer sees.
4. Try the refusals: open a record id that belongs to someone else, preview a change to a column that is not editable, and reuse a used token. Each must be refused.
5. Turn on Dataverse auditing for the tables, and note which contact each server instance belongs to.
