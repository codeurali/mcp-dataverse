---
title: Community
description: Help MCP Dataverse - test it in your own environment, report bugs, request features and fix the documentation.
---

# Community

MCP Dataverse is distributed on npm under the MIT license and maintained by one person. The server's TypeScript source is not published: the public repository holds the compiled server, the documentation and the release workflows. Bug reports, test results from real environments and documentation fixes are what shape the project.

---

## Call for Testers
We're looking for developers and Power Platform professionals to test MCP Dataverse in their own environments. Different Dataverse configurations, org sizes, and use cases help us find edge cases we can't reproduce on our test environment.

### How to Participate

1. **Install MCP Dataverse** in your environment:
   ```bash
   npx mcp-dataverse install
   ```

2. **Try the tools** that matter to your workflow: schema inspection, querying, CRUD, bulk operations, solutions, whatever you use daily. Start on a sandbox environment, in [read-only mode](/security) if you prefer.

3. **Report what you find**:
   - [Open an issue](https://github.com/codeurali/mcp-dataverse/issues) for bugs or unexpected behavior
   - Include the tool name, input, and error message (or unexpected output)
   - Mention your Dataverse region (CRM1, CRM4, CRM12…) — some behaviors are region-specific

### What We're Especially Interested In

| Area | Why |
|:-----|:----|
| **Large environments** | 100+ custom tables, thousands of records — performance and pagination edge cases |
| **GCC / GCC High** | Government cloud configurations with different auth endpoints. Only `*.dynamics.com` environment URLs are accepted today, so this needs testing first |
| **Multi-language orgs** | Localized label handling, option set translations |
| **Heavy plugin environments** | Complex plugin chains, async patterns, trace log volume |
| **Dynamics 365 modules** | Sales, Service, Marketing — module-specific entities and actions |

### Tester Recognition

Active testers who report bugs will be credited in the [Changelog](https://github.com/codeurali/mcp-dataverse/blob/master/CHANGELOG.md) and project README.

---

## Found a Bug?

[Open an issue](https://github.com/codeurali/mcp-dataverse/issues) with:
- Tool name and version (from `npm ls mcp-dataverse`, or the `/health` response in HTTP mode)
- Input JSON you sent
- Expected vs. actual output
- Dataverse environment region

---

## Documentation fixes

The documentation lives in the public repository under `docs/`, and every page has an "Edit this page on GitHub" link. A pull request that fixes a typo, a command or an out-of-date statement is welcome. For code, open an issue instead: the source is not published, so changes to the server go through the maintainer.
