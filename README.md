<a href="https://codeurali.github.io/mcp-dataverse/"><img src="https://codeurali.github.io/mcp-dataverse/readme/cover.gif" width="880" alt="MCP Dataverse. More Dataverse tools. Fewer tokens to start. 74% fewer tokens before your first question, against Microsoft's server. 149 tools behind 6 front tools. 200 write calls in one script, by default. 29 MCP Apps in the chat."></a>

**Ask your AI agent which plug-in broke, why a colleague is locked out, or to hand over 140 cases.** MCP Dataverse connects it to your Microsoft Dataverse environment, in VS Code, Claude, Cursor and other MCP clients.

```bash
npx mcp-dataverse install
```

[How the −74% was counted](https://codeurali.github.io/mcp-dataverse/token-method) · [What the numbers cover](https://codeurali.github.io/mcp-dataverse/capabilities) · [Get started](https://codeurali.github.io/mcp-dataverse/getting-started)

# For technical consultants

### Find the plug-in that broke

<img src="https://codeurali.github.io/mcp-dataverse/readme/plugin.gif" width="880" alt="Saving an opportunity fails. Which plug-in broke? The Plugin Trace Viewer shows OpportunityCalculator failed, with its exception and its trace. Sample data.">

Your agent reads the plug-in trace log: failed runs first, with the exception and what the developer wrote. It can also list the steps registered on the table. Plug-in trace logging must be on in your environment.

### Find out why someone is locked out

<img src="https://codeurali.github.io/mcp-dataverse/readme/panel.gif" width="880" alt="Why can't Ada open this account? The Access Diagnosis app shows the missing right. Sample data.">

### Hand over a colleague's work in one request

<img src="https://codeurali.github.io/mcp-dataverse/readme/script.gif" width="880" alt="Paul has left. Give his open cases to Nadia. The agent writes a short script, the server runs it, 140 cases change owner in one call. Fictional data.">

Up to 200 write calls per script by default. There is no rollback, and a script cannot delete by default.

# For your customers

### Let customers follow their own requests

<img src="https://codeurali.github.io/mcp-dataverse/readme/space.gif" width="880" alt="Where are my support requests? The My space app lists the customer's own support requests. Sample data.">

Your customer asks their AI assistant and sees only their own records. You choose the tables, the names they read and the fields they may change, in one settings text, without code. In the app, they see each change and confirm it before it is saved.

It takes an AI assistant that supports MCP Apps, a sign-in with a limited Dataverse role, and one configured server per customer. It is not a portal: [read how to set it up](https://codeurali.github.io/mcp-dataverse/customer-safe-deployment).

My space is one of 29 MCP Apps. Others help in a customer meeting: Record Timeline shows what happened to a record, Data Quality the state of a table, Adoption Dashboard how much the tables are used.

# Before real data

Your Dataverse roles decide what is allowed. `MCP_READ_ONLY=true` refuses every write. Deletions are listed first; without an approval window in your client, the agent can confirm by itself. [Security](https://codeurali.github.io/mcp-dataverse/security).

Every tool with its parameters: [163 tools · 4 resources · 5 guided workflows](https://github.com/codeurali/mcp-dataverse/blob/master/CAPABILITIES.md). Your agent can use 149 of the tools.

**[Documentation](https://codeurali.github.io/mcp-dataverse/)** · [All tools](https://github.com/codeurali/mcp-dataverse/blob/master/CAPABILITIES.md) · [Changelog](https://github.com/codeurali/mcp-dataverse/blob/master/CHANGELOG.md)

Unofficial community project, not endorsed by Microsoft. Free, MIT-licensed. Microsoft and Dataverse are trademarks of the Microsoft group of companies.
