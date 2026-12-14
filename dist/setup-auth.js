#!/usr/bin/env node
import{readFileSync as z,existsSync as R}from"fs";import{join as D}from"path";import{homedir as J}from"os";import{z as s}from"zod";var w=s.object({environmentUrl:s.string().url("Must be a valid Dataverse environment URL").refine(e=>e.startsWith("https://"),{message:"Dataverse environment URL must use HTTPS"}).refine(e=>{try{return new URL(e).hostname.toLowerCase().endsWith(".dynamics.com")}catch{return!1}},{message:"environmentUrl must be a *.dynamics.com host"}),requestTimeoutMs:s.number().positive().default(3e4),maxRetries:s.number().min(0).max(10).default(3),maxConcurrentRequests:s.number().int().min(1).max(1e3).default(50),readOnly:s.boolean().default(!1),authMethod:s.enum(["device-code","client-credentials","managed-identity"]).default("device-code"),tenantId:s.string().min(1).optional(),clientId:s.string().min(1).optional(),clientSecret:s.string().min(1).optional(),managedIdentityClientId:s.string().min(1).optional()}).superRefine((e,t)=>{e.authMethod==="client-credentials"&&(e.tenantId||t.addIssue({code:s.ZodIssueCode.custom,path:["tenantId"],message:"tenantId is required when authMethod is 'client-credentials'"}),e.clientId||t.addIssue({code:s.ZodIssueCode.custom,path:["clientId"],message:"clientId is required when authMethod is 'client-credentials'"}),e.clientSecret||t.addIssue({code:s.ZodIssueCode.custom,path:["clientSecret"],message:"clientSecret is required when authMethod is 'client-credentials'. Prefer AZURE_CLIENT_SECRET env var over storing it in config.json."}))});import{createCipheriv as O,createDecipheriv as N,createHash as S,randomBytes as E}from"crypto";import{existsSync as $,mkdirSync as F,readFileSync as B,writeFileSync as L}from"fs";import{dirname as q,join as j}from"path";import{homedir as V}from"os";var H=j(V(),".mcp-dataverse",".salt");function T(){let e=[process.env.COMPUTERNAME??process.env.HOSTNAME??"",process.env.USERNAME??process.env.USER??"","mcp-dataverse-cache-v1"].join(".");return S("sha256").update(e).digest()}function Z(e){let t;function n(){if(t!==void 0)return t;try{if($(e)){let o=B(e,"utf-8").trim();if(/^[0-9a-f]{64}$/.test(o))return t=o,o}}catch{}return t=null,null}function c(){let o=n();if(o!==null)return o;try{let r=E(32).toString("hex");return F(q(e),{recursive:!0}),L(e,r,{encoding:"utf-8",mode:384}),t=r,r}catch{return t=null,null}}function i(o){let r=[process.env.COMPUTERNAME??process.env.HOSTNAME??"",process.env.USERNAME??process.env.USER??"",o,"mcp-dataverse-cache-v2"].join(".");return S("sha256").update(r).digest()}function a(o,r,u){let h=E(16),l=O("aes-256-gcm",o,h),d=Buffer.concat([l.update(u,"utf-8"),l.final()]),m={v:r,iv:h.toString("hex"),tag:l.getAuthTag().toString("hex"),d:d.toString("hex")};return JSON.stringify(m)}function p(o,r){let u=Buffer.from(r.iv,"hex"),h=Buffer.from(r.tag,"hex"),l=Buffer.from(r.d,"hex"),d=N("aes-256-gcm",o,u);return d.setAuthTag(h),d.update(l).toString("utf-8")+d.final("utf-8")}function f(o){let r=JSON.parse(o);if(r.v!==1&&r.v!==2)throw new Error("Unknown encrypted-blob format version");return r}return{encryptForDisk(o){let r=c();return r!==null?a(i(r),2,o):a(T(),1,o)},decryptFromDisk(o){let r=f(o);if(r.v===1)return p(T(),r);let u=n();if(u===null)throw new Error("Cannot decrypt v2 blob: salt file missing. The data was encrypted on a different machine, user, or install.");return p(i(u),r)},isEncryptedBlob(o){try{let r=JSON.parse(o);return(r.v===1||r.v===2)&&typeof r.iv=="string"&&typeof r.tag=="string"&&typeof r.d=="string"}catch{return!1}}}}var y=Z(H);function k(e){return y.encryptForDisk(e)}function v(e){return y.decryptFromDisk(e)}function A(e){return y.isEncryptedBlob(e)}function b(e){return e!==void 0&&/^(true|1|yes|on)$/i.test(e.trim())}var I="config.json";function x(){let e=D(J(),".mcp-dataverse",I),t=process.env.MCP_CONFIG_PATH??(R(e)?e:D(process.cwd(),I)),n={};if(R(t)){let m=z(t,"utf-8");try{n=JSON.parse(m)}catch{throw new Error(`Invalid JSON in ${t}. Check for syntax errors (trailing commas, missing quotes).`)}}let c=process.env.DATAVERSE_ENV_URL??process.env.environmentUrl;c&&(n.environmentUrl=c);let i=process.env.REQUEST_TIMEOUT_MS??process.env.requestTimeoutMs;i&&(n.requestTimeoutMs=Number(i));let a=process.env.MAX_RETRIES??process.env.maxRetries;a&&(n.maxRetries=Number(a));let p=process.env.MCP_MAX_CONCURRENT_REQUESTS??process.env.maxConcurrentRequests;p&&(n.maxConcurrentRequests=Number(p));let f=process.env.MCP_READ_ONLY??process.env.readOnly;f!==void 0&&(n.readOnly=b(f));let o=process.env.AUTH_METHOD??process.env.authMethod;o&&(n.authMethod=o);let r=process.env.AZURE_TENANT_ID??process.env.tenantId;r&&(n.tenantId=r);let u=process.env.AZURE_CLIENT_ID??process.env.clientId;u&&(n.clientId=u);let h=process.env.AZURE_CLIENT_SECRET??process.env.clientSecret;if(h)n.clientSecret=h;else if(typeof n.clientSecret=="string"&&A(n.clientSecret))try{n.clientSecret=v(n.clientSecret)}catch{throw new Error("Failed to decrypt clientSecret from config.json. The config may have been created on a different machine or user account. Re-run 'npx mcp-dataverse install' or set AZURE_CLIENT_SECRET env var.")}let l=process.env.AZURE_MANAGED_IDENTITY_CLIENT_ID??process.env.managedIdentityClientId;l&&(n.managedIdentityClientId=l);let d=w.safeParse(n);if(!d.success)throw new Error(`Invalid configuration:
${d.error.issues.map(m=>`  - ${m.path.join(".")}: ${m.message}`).join(`
`)}`);return d.data}import{PublicClientApplication as Y}from"@azure/msal-node";import{existsSync as W,mkdirSync as G,readFileSync as K,renameSync as M,writeFileSync as Q}from"fs";import{homedir as X}from"os";import{join as C}from"path";import{exec as ee}from"child_process";import{platform as U}from"process";function _(e){let t=U==="win32"?`echo|set /p="${e}"| clip`:U==="darwin"?`printf '%s' '${e}' | pbcopy`:`printf '%s' '${e}' | xclip -selection clipboard 2>/dev/null || printf '%s' '${e}' | xsel --clipboard 2>/dev/null`;ee(t,()=>{})}var te="1950a258-227b-4e31-a9cf-717495945fc2",ne=C(X(),".mcp-dataverse"),P=C(ne,"msal-cache.json"),re=300*1e3;function ie(e){if(!W(e))return null;let t=K(e,"utf-8"),n;try{n=v(t)}catch{n=t}try{return JSON.parse(n),n}catch(c){let i=`${e}.unreadable-${Date.now()}`;try{M(e,i)}catch{}return process.stderr.write(`
[mcp-dataverse] Token cache unreadable (${c instanceof Error?c.message:String(c)}); moved to ${i}. You will be asked to sign in once.
`),null}}function oe(e,t){G(C(e,".."),{recursive:!0});let n=`${e}.${process.pid}.${Date.now()}.tmp`;Q(n,k(t),{encoding:"utf-8",mode:384}),M(n,e)}function se(){return{beforeCacheAccess:async e=>{let t=ie(P);if(t!==null)try{e.tokenCache.deserialize(t)}catch(n){process.stderr.write(`
[mcp-dataverse] Token cache could not be loaded: ${n instanceof Error?n.message:String(n)}
`)}},afterCacheAccess:async e=>{e.cacheHasChanged&&oe(P,e.tokenCache.serialize())}}}var g=class{environmentUrl;pca;cachedToken=null;tokenExpiresAt=0;pendingAuth=null;backgroundAuthFlow=null;activeDeviceCode=null;constructor(t){this.environmentUrl=t.replace(/\/$/,""),this.pca=new Y({auth:{clientId:te,authority:"https://login.microsoftonline.com/common"},cache:{cachePlugin:se()}})}async getToken(){let t=Date.now();return this.cachedToken!==null&&this.tokenExpiresAt>t+6e4?this.cachedToken:this.pendingAuth!==null?this.pendingAuth:(this.pendingAuth=this.refreshToken().finally(()=>{this.pendingAuth=null}),this.pendingAuth)}invalidateToken(){this.cachedToken=null,this.tokenExpiresAt=0}async isAuthenticated(){try{return await this.getToken(),!0}catch{return!1}}async setupViaDeviceCode(){await this.runDeviceCodeFlowBlocking()}async refreshToken(){let t=await this.pca.getAllAccounts();if(t.length>0)try{return await this.acquireSilently()}catch{process.stderr.write(`
[mcp-dataverse] Session expired \u2014 initiating re-authentication.
`)}return this.authenticateViaDeviceCode(t.length===0?"first-time":"session-expired")}async authenticateViaDeviceCode(t){if(this.backgroundAuthFlow)try{return await this.acquireSilently()}catch{}let n=null,c=new Promise(i=>{n=i});if(this.backgroundAuthFlow||(this.activeDeviceCode=null,this.backgroundAuthFlow=this.pca.acquireTokenByDeviceCode({scopes:[`${this.environmentUrl}/.default`],deviceCodeCallback:i=>{_(i.userCode),this.activeDeviceCode={userCode:i.userCode,verificationUri:i.verificationUri},n?.(),n=null,process.stderr.write(`
[mcp-dataverse] Sign in required

  1. Open ${i.verificationUri} in your browser
     (use the browser profile linked to your Power Platform account)
  2. Paste the code: ${i.userCode}  (already copied to your clipboard)
  3. Sign in with your work account

`)}}).then(i=>{i&&(this.cacheResult(i),process.stderr.write(`
[mcp-dataverse] Authenticated \u2713  Token cached.

`))}).catch(i=>{let a=i instanceof Error?i.message:String(i);process.stderr.write(`
[mcp-dataverse] Background auth failed: ${a}
`)}).finally(()=>{this.backgroundAuthFlow=null,this.activeDeviceCode=null}),await Promise.race([c,new Promise(i=>setTimeout(i,6e3))])),this.activeDeviceCode!==null){let{userCode:i,verificationUri:a}=this.activeDeviceCode,p=t==="first-time"?"First-time sign-in required to connect to Dataverse.":"Your Dataverse session has expired. Please sign in again.";throw new Error(`${p}

  1. Open this URL in your browser:
     ${a}

  2. Enter the code: ${i}  (already copied to your clipboard)

  3. Sign in with your organizational (work/school) account

Authentication is running in the background. Once you have signed in, retry this command.`)}throw new Error(`Authentication required but could not reach the Microsoft sign-in service.
Check your network connection and retry.

Alternatively, pre-authenticate via the terminal:
  npx -p mcp-dataverse mcp-dataverse-auth ${this.environmentUrl}
Then restart the MCP server.`)}async acquireSilently(){let t=await this.pca.getAllAccounts();if(t.length===0)throw new Error("No account found in cache after authentication.");let n=await this.pca.acquireTokenSilent({scopes:[`${this.environmentUrl}/.default`],account:t[0]});if(!n?.accessToken)throw new Error("Token acquisition returned an empty access token.");return this.cacheResult(n),n.accessToken}async runDeviceCodeFlowBlocking(){let t=await Promise.race([this.pca.acquireTokenByDeviceCode({scopes:[`${this.environmentUrl}/.default`],deviceCodeCallback:n=>{_(n.userCode),process.stderr.write(`
[mcp-dataverse] Sign in required

  1. Open ${n.verificationUri} in your browser
     (use the browser profile linked to your Power Platform account)
  2. Paste the code: ${n.userCode}  (already copied to your clipboard)
  3. Sign in with your work account

`)}}),new Promise((n,c)=>setTimeout(()=>c(new Error("Authentication timed out after 5 minutes. Please try again.")),re))]);t&&(this.cacheResult(t),process.stderr.write(`
[mcp-dataverse] Authenticated \u2713  Token cached \u2014 no sign-in needed next time.

`))}cacheResult(t){this.cachedToken=t.accessToken,this.tokenExpiresAt=t.expiresOn?.getTime()??Date.now()+3300*1e3}};async function ce(){process.stderr.write(`MCP Dataverse \u2014 One-time Authentication Setup
`),process.stderr.write(`\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
`);let e=process.argv[2];e&&(process.env.DATAVERSE_ENV_URL=e);let t;try{t=x()}catch{process.stderr.write(`Environment URL is required.
Usage: npx -p mcp-dataverse mcp-dataverse-auth https://yourorg.crm.dynamics.com
Or set DATAVERSE_ENV_URL before running.
`),process.exit(1)}process.stderr.write(`Environment : ${t.environmentUrl}
`),process.stderr.write(`Token cache : ~/.mcp-dataverse/msal-cache.json

`),process.stderr.write(`A browser window will open. Sign in with your Microsoft account.

`),await new g(t.environmentUrl).setupViaDeviceCode(),process.stderr.write(`
\u2713 Authentication successful!
  Token cached in ~/.mcp-dataverse/msal-cache.json

  Restart the MCP server in VS Code to apply.
`)}ce().catch(e=>{process.stderr.write(`
Setup failed: ${e instanceof Error?e.message:String(e)}
`),process.exit(1)});
