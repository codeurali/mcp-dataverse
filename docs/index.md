---
layout: page
sidebar: false
title: MCP Dataverse — MCP server for Microsoft Dataverse
description: An MCP server that gives AI agents the real Dataverse schema and 163 tools to act on it. Three auth modes. Works with VS Code Copilot, Claude, Cursor, Windsurf and more.
---

<div class="hp-root">

<header class="hp-hero">
  <div class="hp-hero-copy">
    <span class="hp-mono hp-hero-eyebrow">Model Context Protocol / Microsoft Dataverse</span>
    <h1 class="hp-hero-title">Your agent should read the <em>schema</em> before it writes a query.</h1>
    <p class="hp-hero-sub">
      Most agents guess at Dataverse: invented columns, malformed OData, blind updates. MCP Dataverse gives them the real data model and 163 tools to work with it, under the identity and permissions you already manage.
    </p>
    <div class="hp-hero-actions">
      <a href="/mcp-dataverse/getting-started" class="hp-btn-primary">Get started</a>
      <a href="/mcp-dataverse/capabilities" class="hp-btn-ghost">Tool reference</a>
      <a href="https://github.com/codeurali/mcp-dataverse" class="hp-btn-ghost" target="_blank" rel="noopener">GitHub</a>
    </div>
    <div class="hp-hero-install"><CopyCommand command="npx mcp-dataverse install" /></div>
  </div>
  <div class="hp-hero-art"><SchemaOrbit /></div>
</header>

<HeroProof />
<ProofStrip />

<section class="hp-section">
  <div class="hp-section-head">
    <span class="hp-section-eyebrow">Principles</span>
    <h2 class="hp-section-title">Built for agents that have to be right.</h2>
    <p class="hp-section-sub">A Dataverse environment is a system of record. The server is designed around that fact.</p>
  </div>
  <div class="hp-list">
    <div class="hp-item"><span class="idx">01</span><h3>Schema first</h3><p>Agents can read entity definitions, relationships, option sets and keys before they act, so column names are checked rather than guessed.</p></div>
    <div class="hp-item"><span class="idx">02</span><h3>Entra ID identity, Dataverse permissions</h3><p>Sign in with Microsoft Entra ID as a user, an app registration or a managed identity. Dataverse security roles decide what is allowed; the server adds no privilege. <a href="/mcp-dataverse/security">Security and guardrails</a></p></div>
    <div class="hp-item"><span class="idx">03</span><h3>Breadth that matches the platform</h3><p>OData and FetchXML queries, batch requests of up to 1,000 operations, bulk create, update, upsert and delete, solution export and import, audit logs, plugin and workflow traces, security roles, record sharing, record merge, impersonation and delta sync. <a href="/mcp-dataverse/capabilities">Every tool, by category</a></p></div>
    <div class="hp-item"><span class="idx">04</span><h3>Guardrails you can switch on</h3><p>Read-only mode exposes only the <!--sync:readOnly-->105<!--/sync--> read-only tools and refuses everything else. <!--sync:destructive-->15<!--/sync--> tools are marked destructive, <!--sync:confirm-->14<!--/sync--> require an explicit confirmation, and a hosted server can refuse to start without inbound authentication.</p></div>
    <div class="hp-item"><span class="idx">05</span><h3>Runs where you need it</h3><p>Local over stdio with your own sign-in, or hosted over Streamable HTTP with device code, client credentials or managed identity to Dataverse, and an Entra ID JWT or a shared secret from your callers. <a href="/mcp-dataverse/authentication/">Authentication guide</a></p></div>
    <div class="hp-item"><span class="idx">06</span><h3>One server, any MCP client</h3><p>Setup guides for VS Code Copilot, Claude Desktop, Claude Code, Cursor, Windsurf, Gemini CLI and Codex CLI. Anything that speaks MCP over stdio or Streamable HTTP can connect. <a href="/mcp-dataverse/multi-client-setup">Client setup</a></p></div>
  </div>
</section>

<section class="hp-section">
  <div class="hp-section-head">
    <span class="hp-section-eyebrow">Quickstart</span>
    <h2 class="hp-section-title">Three steps, about two minutes.</h2>
    <p class="hp-section-sub">You need Node.js 20 or later, a Dataverse environment URL and a work account with access to it.</p>
  </div>
  <div class="hp-list">
    <div class="hp-item"><span class="idx">01</span><h3>Install</h3><p>Run the wizard. It asks for your environment URL and sign-in mode, saves <code>~/.mcp-dataverse/config.json</code> and registers the server in VS Code.</p></div>
    <div class="hp-item"><span class="idx">02</span><h3>Sign in</h3><p>With device code, the wizard shows a Microsoft sign-in URL and a code, and the token is cached encrypted. Unattended jobs use client credentials or a managed identity instead.</p></div>
    <div class="hp-item"><span class="idx">03</span><h3>Ask</h3><p>Open your agent and try <em>"Who am I in Dataverse?"</em>, then <em>"List my custom tables"</em>. If something is off, <code>npx mcp-dataverse doctor</code> checks configuration, sign-in and connectivity.</p></div>
  </div>
  <div class="hp-hero-install"><CopyCommand command="npx mcp-dataverse install" /></div>
  <p class="hp-section-sub" style="margin-top:1rem">Using another client? <a href="/mcp-dataverse/getting-started">Getting started</a> has the configuration for it.</p>
</section>


<section class="hp-section">
  <div class="hp-section-head">
    <span class="hp-section-eyebrow">In practice</span>
    <h2 class="hp-section-title">One call, one structured answer.</h2>
    <p class="hp-section-sub">Every tool returns a typed result with a summary and next-step suggestions, so the agent can chain operations without guessing.</p>
  </div>
  <InteractiveDemo />
</section>

<section class="hp-section">
  <div class="hp-section-head">
    <span class="hp-section-eyebrow">Capabilities</span>
    <h2 class="hp-section-title">What changes in a working day.</h2>
    <p class="hp-section-sub">Six workflows that used to mean portal tabs and one-off scripts.</p>
  </div>
  <CapabilityScenarios />
</section>

<section class="hp-section">
  <div class="hp-section-head">
    <span class="hp-section-eyebrow">Where it fits</span>
    <h2 class="hp-section-title">Next to Microsoft's Dataverse MCP server, not instead of it.</h2>
    <p class="hp-section-sub">Microsoft publishes its own Dataverse MCP server. The two overlap on records and tables and differ on the rest.</p>
  </div>
  <div class="hp-list">
    <div class="hp-item"><span class="idx">A</span><h3>Choose Microsoft's server for</h3><p>A hosted, Microsoft-supported endpoint governed from the Power Platform admin center, with semantic search over data and schema, and native use from Copilot Studio.</p></div>
    <div class="hp-item"><span class="idx">B</span><h3>Choose MCP Dataverse for</h3><p>Operations and diagnostics the published Microsoft tool list does not name: FetchXML, batch and bulk writes, solution export and import, audit, plugin and workflow traces, security role management, plus a read-only switch you control and sign-in as an app registration or a managed identity.</p></div>
    <div class="hp-item"><span class="idx">C</span><h3>Run both</h3><p>They are separate MCP servers. An agent can have both connected, using each where it is stronger. <a href="/mcp-dataverse/compare">The comparison, with sources and dates</a></p></div>
  </div>
</section>

<CompatibilityLogos />

<div class="hp-cta">
  <div>
    <h2>Connect an agent to Dataverse in two minutes.</h2>
    <p>Run the installer, sign in, and ask your first question about your own data. Start with a sandbox environment and read-only mode if you want to look before you write.</p>
  </div>
  <div class="hp-cta-actions">
    <a href="/mcp-dataverse/getting-started" class="hp-btn-primary">Get started</a>
    <a href="/mcp-dataverse/capabilities" class="hp-btn-ghost">Browse all capabilities</a>
  </div>
</div>

</div>
