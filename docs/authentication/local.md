---
title: Device Code (Interactive)
description: Authenticate as yourself using your Microsoft work account. No App Registration, no secrets required.
---

# Device Code

Authenticate as yourself using your Microsoft work account. No App Registration, no secrets, no Azure configuration.

**Intended for:** local development, personal use on your own machine.  
**Not for:** unattended servers, CI/CD, shared deployments.

---

## Configuration

`~/.mcp-dataverse/config.json` (created by `npx mcp-dataverse install`):

```json
{
  "environmentUrl": "https://yourorg.crm.dynamics.com"
}
```

`device-code` is the default — no `authMethod` field required.

---

## First sign-in

`npx mcp-dataverse install` signs you in at the end of the wizard. If you configured the server by hand, your first tool call returns an error message that contains the sign-in URL and a code (the code is also copied to your clipboard):

```
First-time sign-in required to connect to Dataverse.

  1. Open this URL in your browser:
     https://microsoft.com/devicelogin
  2. Enter the code: ABCD-EFGH
```

Open the URL, enter the code, complete the sign-in, then repeat your request. To sign in ahead of time from a terminal, run `npx -p mcp-dataverse mcp-dataverse-auth https://yourorg.crm.dynamics.com`. The token is cached in
`~/.mcp-dataverse/msal-cache.json` and stays valid for approximately 90 days.

---

## Verify

```bash
npx mcp-dataverse doctor
```

Each check prints a pass or fail line (configuration, token, `WhoAmI`), and the command exits non-zero when one fails.

---

## Prerequisites

- Node.js 20+
- A Dataverse environment URL
- A Microsoft work account with access to that environment
