#!/usr/bin/env node
import{readFileSync as z,existsSync as b}from"fs";import{join as I}from"path";import{homedir as J}from"os";import{z as s}from"zod";var C=s.object({environmentUrl:s.string().url("Must be a valid Dataverse environment URL").refine(e=>e.startsWith("https://"),{message:"Dataverse environment URL must use HTTPS"}).refine(e=>{try{return new URL(e).hostname.toLowerCase().endsWith(".dynamics.com")}catch{return!1}},{message:"environmentUrl must be a *.dynamics.com host"}),requestTimeoutMs:s.number().positive().default(3e4),maxRetries:s.number().min(0).max(10).default(3),readOnly:s.boolean().default(!1),authMethod:s.enum(["device-code","client-credentials","managed-identity"]).default("device-code"),tenantId:s.string().min(1).optional(),clientId:s.string().min(1).optional(),clientSecret:s.string().min(1).optional(),managedIdentityClientId:s.string().min(1).optional()}).superRefine((e,t)=>{e.authMethod==="client-credentials"&&(e.tenantId||t.addIssue({code:s.ZodIssueCode.custom,path:["tenantId"],message:"tenantId is required when authMethod is 'client-credentials'"}),e.clientId||t.addIssue({code:s.ZodIssueCode.custom,path:["clientId"],message:"clientId is required when authMethod is 'client-credentials'"}),e.clientSecret||t.addIssue({code:s.ZodIssueCode.custom,path:["clientSecret"],message:"clientSecret is required when authMethod is 'client-credentials'. Prefer AZURE_CLIENT_SECRET env var over storing it in config.json."}))});import{createCipheriv as O,createDecipheriv as N,createHash as T,randomBytes as w}from"crypto";import{existsSync as F,mkdirSync as B,readFileSync as $,writeFileSync as L}from"fs";import{dirname as q,join as j}from"path";import{homedir as V}from"os";var H=j(V(),".mcp-dataverse",".salt");function E(){let e=[process.env.COMPUTERNAME??process.env.HOSTNAME??"",process.env.USERNAME??process.env.USER??"","mcp-dataverse-cache-v1"].join(".");return T("sha256").update(e).digest()}function Z(e){let t;function n(){if(t!==void 0)return t;try{if(F(e)){let o=$(e,"utf-8").trim();if(/^[0-9a-f]{64}$/.test(o))return t=o,o}}catch{}return t=null,null}function l(){let o=n();if(o!==null)return o;try{let r=w(32).toString("hex");return B(q(e),{recursive:!0}),L(e,r,{encoding:"utf-8",mode:384}),t=r,r}catch{return t=null,null}}function i(o){let r=[process.env.COMPUTERNAME??process.env.HOSTNAME??"",process.env.USERNAME??process.env.USER??"",o,"mcp-dataverse-cache-v2"].join(".");return T("sha256").update(r).digest()}function a(o,r,d){let h=w(16),u=O("aes-256-gcm",o,h),c=Buffer.concat([u.update(d,"utf-8"),u.final()]),M={v:r,iv:h.toString("hex"),tag:u.getAuthTag().toString("hex"),d:c.toString("hex")};return JSON.stringify(M)}function p(o,r){let d=Buffer.from(r.iv,"hex"),h=Buffer.from(r.tag,"hex"),u=Buffer.from(r.d,"hex"),c=N("aes-256-gcm",o,d);return c.setAuthTag(h),c.update(u).toString("utf-8")+c.final("utf-8")}function f(o){let r=JSON.parse(o);if(r.v!==1&&r.v!==2)throw new Error("Unknown encrypted-blob format version");return r}return{encryptForDisk(o){let r=l();return r!==null?a(i(r),2,o):a(E(),1,o)},decryptFromDisk(o){let r=f(o);if(r.v===1)return p(E(),r);let d=n();if(d===null)throw new Error("Cannot decrypt v2 blob: salt file missing. The data was encrypted on a different machine, user, or install.");return p(i(d),r)},isEncryptedBlob(o){try{let r=JSON.parse(o);return(r.v===1||r.v===2)&&typeof r.iv=="string"&&typeof r.tag=="string"&&typeof r.d=="string"}catch{return!1}}}}var g=Z(H);function k(e){return g.encryptForDisk(e)}function m(e){return g.decryptFromDisk(e)}function S(e){return g.isEncryptedBlob(e)}function A(e){return e!==void 0&&/^(true|1|yes|on)$/i.test(e.trim())}var D="config.json";function R(){let e=I(J(),".mcp-dataverse",D),t=process.env.MCP_CONFIG_PATH??(b(e)?e:I(process.cwd(),D)),n={};if(b(t)){let c=z(t,"utf-8");try{n=JSON.parse(c)}catch{throw new Error(`Invalid JSON in ${t}. Check for syntax errors (trailing commas, missing quotes).`)}}let l=process.env.DATAVERSE_ENV_URL??process.env.environmentUrl;l&&(n.environmentUrl=l);let i=process.env.REQUEST_TIMEOUT_MS??process.env.requestTimeoutMs;i&&(n.requestTimeoutMs=Number(i));let a=process.env.MAX_RETRIES??process.env.maxRetries;a&&(n.maxRetries=Number(a));let p=process.env.MCP_READ_ONLY??process.env.readOnly;p!==void 0&&(n.readOnly=A(p));let f=process.env.AUTH_METHOD??process.env.authMethod;f&&(n.authMethod=f);let o=process.env.AZURE_TENANT_ID??process.env.tenantId;o&&(n.tenantId=o);let r=process.env.AZURE_CLIENT_ID??process.env.clientId;r&&(n.clientId=r);let d=process.env.AZURE_CLIENT_SECRET??process.env.clientSecret;if(d)n.clientSecret=d;else if(typeof n.clientSecret=="string"&&S(n.clientSecret))try{n.clientSecret=m(n.clientSecret)}catch{throw new Error("Failed to decrypt clientSecret from config.json. The config may have been created on a different machine or user account. Re-run 'npx mcp-dataverse install' or set AZURE_CLIENT_SECRET env var.")}let h=process.env.AZURE_MANAGED_IDENTITY_CLIENT_ID??process.env.managedIdentityClientId;h&&(n.managedIdentityClientId=h);let u=C.safeParse(n);if(!u.success)throw new Error(`Invalid configuration:
${u.error.issues.map(c=>`  - ${c.path.join(".")}: ${c.message}`).join(`
`)}`);return u.data}import{PublicClientApplication as W}from"@azure/msal-node";import{existsSync as Y,mkdirSync as G,readFileSync as K,writeFileSync as Q}from"fs";import{homedir as X}from"os";import{join as P}from"path";import{exec as ee}from"child_process";import{platform as x}from"process";function U(e){let t=x==="win32"?`echo|set /p="${e}"| clip`:x==="darwin"?`printf '%s' '${e}' | pbcopy`:`printf '%s' '${e}' | xclip -selection clipboard 2>/dev/null || printf '%s' '${e}' | xsel --clipboard 2>/dev/null`;ee(t,()=>{})}var te="1950a258-227b-4e31-a9cf-717495945fc2",_=P(X(),".mcp-dataverse"),y=P(_,"msal-cache.json"),ne=300*1e3;function re(){return{beforeCacheAccess:async e=>{if(Y(y))try{let t=K(y,"utf-8"),n;try{n=m(t)}catch{n=t}e.tokenCache.deserialize(n)}catch{}},afterCacheAccess:async e=>{e.cacheHasChanged&&(G(_,{recursive:!0}),Q(y,k(e.tokenCache.serialize()),{encoding:"utf-8",mode:384}))}}}var v=class{environmentUrl;pca;cachedToken=null;tokenExpiresAt=0;pendingAuth=null;backgroundAuthFlow=null;activeDeviceCode=null;constructor(t){this.environmentUrl=t.replace(/\/$/,""),this.pca=new W({auth:{clientId:te,authority:"https://login.microsoftonline.com/common"},cache:{cachePlugin:re()}})}async getToken(){let t=Date.now();return this.cachedToken!==null&&this.tokenExpiresAt>t+6e4?this.cachedToken:this.pendingAuth!==null?this.pendingAuth:(this.pendingAuth=this.refreshToken().finally(()=>{this.pendingAuth=null}),this.pendingAuth)}invalidateToken(){this.cachedToken=null,this.tokenExpiresAt=0}async isAuthenticated(){try{return await this.getToken(),!0}catch{return!1}}async setupViaDeviceCode(){await this.runDeviceCodeFlowBlocking()}async refreshToken(){let t=await this.pca.getAllAccounts();if(t.length>0)try{return await this.acquireSilently()}catch{process.stderr.write(`
[mcp-dataverse] Session expired \u2014 initiating re-authentication.
`)}return this.authenticateViaDeviceCode(t.length===0?"first-time":"session-expired")}async authenticateViaDeviceCode(t){if(this.backgroundAuthFlow)try{return await this.acquireSilently()}catch{}let n=null,l=new Promise(i=>{n=i});if(this.backgroundAuthFlow||(this.activeDeviceCode=null,this.backgroundAuthFlow=this.pca.acquireTokenByDeviceCode({scopes:[`${this.environmentUrl}/.default`],deviceCodeCallback:i=>{U(i.userCode),this.activeDeviceCode={userCode:i.userCode,verificationUri:i.verificationUri},n?.(),n=null,process.stderr.write(`
[mcp-dataverse] Sign in required

  1. Open ${i.verificationUri} in your browser
     (use the browser profile linked to your Power Platform account)
  2. Paste the code: ${i.userCode}  (already copied to your clipboard)
  3. Sign in with your work account

`)}}).then(i=>{i&&(this.cacheResult(i),process.stderr.write(`
[mcp-dataverse] Authenticated \u2713  Token cached.

`))}).catch(i=>{let a=i instanceof Error?i.message:String(i);process.stderr.write(`
[mcp-dataverse] Background auth failed: ${a}
`)}).finally(()=>{this.backgroundAuthFlow=null,this.activeDeviceCode=null}),await Promise.race([l,new Promise(i=>setTimeout(i,6e3))])),this.activeDeviceCode!==null){let{userCode:i,verificationUri:a}=this.activeDeviceCode,p=t==="first-time"?"First-time sign-in required to connect to Dataverse.":"Your Dataverse session has expired. Please sign in again.";throw new Error(`${p}

  1. Open this URL in your browser:
     ${a}

  2. Enter the code: ${i}  (already copied to your clipboard)

  3. Sign in with your organizational (work/school) account

Authentication is running in the background. Once you have signed in, retry this command.`)}throw new Error(`Authentication required but could not reach the Microsoft sign-in service.
Check your network connection and retry.

Alternatively, pre-authenticate via the terminal:
  npx mcp-dataverse-auth ${this.environmentUrl}
Then restart the MCP server.`)}async acquireSilently(){let t=await this.pca.getAllAccounts();if(t.length===0)throw new Error("No account found in cache after authentication.");let n=await this.pca.acquireTokenSilent({scopes:[`${this.environmentUrl}/.default`],account:t[0]});if(!n?.accessToken)throw new Error("Token acquisition returned an empty access token.");return this.cacheResult(n),n.accessToken}async runDeviceCodeFlowBlocking(){let t=await Promise.race([this.pca.acquireTokenByDeviceCode({scopes:[`${this.environmentUrl}/.default`],deviceCodeCallback:n=>{U(n.userCode),process.stderr.write(`
[mcp-dataverse] Sign in required

  1. Open ${n.verificationUri} in your browser
     (use the browser profile linked to your Power Platform account)
  2. Paste the code: ${n.userCode}  (already copied to your clipboard)
  3. Sign in with your work account

`)}}),new Promise((n,l)=>setTimeout(()=>l(new Error("Authentication timed out after 5 minutes. Please try again.")),ne))]);t&&(this.cacheResult(t),process.stderr.write(`
[mcp-dataverse] Authenticated \u2713  Token cached \u2014 no sign-in needed next time.

`))}cacheResult(t){this.cachedToken=t.accessToken,this.tokenExpiresAt=t.expiresOn?.getTime()??Date.now()+3300*1e3}};async function ie(){process.stderr.write(`MCP Dataverse \u2014 One-time Authentication Setup
`),process.stderr.write(`\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
`);let e=process.argv[2];e&&(process.env.DATAVERSE_ENV_URL=e);let t;try{t=R()}catch{process.stderr.write(`Environment URL is required.
Usage: npx mcp-dataverse-auth https://yourorg.crm.dynamics.com
Or set DATAVERSE_ENV_URL before running.
`),process.exit(1)}process.stderr.write(`Environment : ${t.environmentUrl}
`),process.stderr.write(`Token cache : ~/.mcp-dataverse/msal-cache.json

`),process.stderr.write(`A browser window will open. Sign in with your Microsoft account.

`),await new v(t.environmentUrl).setupViaDeviceCode(),process.stderr.write(`
\u2713 Authentication successful!
  Token cached in ~/.mcp-dataverse/msal-cache.json

  Restart the MCP server in VS Code to apply.
`)}ie().catch(e=>{process.stderr.write(`
Setup failed: ${e instanceof Error?e.message:String(e)}
`),process.exit(1)});
