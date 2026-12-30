---
title: Current limits
description: What MCP Dataverse cannot do today.
---

# Current limits

| Tool | Limit |
|:-----|:------|
| `dataverse_update_entity` | Changing a flag can fail with `0x80060888` on some environments |
| `dataverse_search` | Needs Dataverse Search to be enabled; otherwise returns `ENV_LIMITATION` |
| `dataverse_batch_execute` | No `$<Content-ID>` references between operations |
| `dataverse_execute_fetchxml` | One page unless `fetchAll=true` (at most 100 pages or 50,000 records) |
| `dataverse_retrieve_multiple_with_paging` | At most 50,000 records |
| `dataverse_query` | At most 5,000 records per call |
| `dataverse_change_detection` | One page per call |

Past fixes are in the [CHANGELOG](https://github.com/codeurali/mcp-dataverse/blob/master/CHANGELOG.md).
