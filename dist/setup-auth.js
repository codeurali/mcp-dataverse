#!/usr/bin/env node
import{readFileSync as we,existsSync as W}from"fs";import{join as z}from"path";import{homedir as be}from"os";import{z as i}from"zod";function E(e){return e!==void 0&&/^(true|1|yes|on)$/i.test(e.trim())}import{z as l}from"zod";var Q=/^[a-z_][a-z0-9_]{0,63}$/,ee=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;var te=new Set(["ownerid","owninguser","owningteam","owningbusinessunit","statecode","statuscode","createdby","createdon","createdonbehalfby","modifiedby","modifiedon","modifiedonbehalfby","versionnumber","transactioncurrencyid","overriddencreatedon","importsequencenumber"]),v=l.string().regex(Q,"must be a lowercase logical name such as 'description'"),I=e=>new Set(e).size===e.length,ne=l.object({label:l.string().trim().min(1).max(60).optional(),owner:l.boolean().default(!1),contactColumns:l.array(v).max(5).default([]),self:l.boolean().default(!1),readable:l.array(v).min(1).max(30),editable:l.array(v).max(20).default([])}).strict().superRefine((e,n)=>{let t=(o,s)=>n.addIssue({code:"custom",message:o,path:[s]});!e.owner&&!e.self&&e.contactColumns.length===0&&t("needs a rule that says which records are 'mine': owner, contactColumns or self","owner"),I(e.readable)||t("lists a column twice","readable"),I(e.editable)||t("lists a column twice","editable");for(let o of e.editable)e.readable.includes(o)||t(`'${o}' is editable but not readable: list it in 'readable' too`,"editable"),te.has(o)&&t(`'${o}' is an ownership, state or audit column and can never be editable`,"editable"),e.contactColumns.includes(o)&&t(`'${o}' defines which records are mine and can never be editable`,"editable")}),re=l.object({contactId:l.string().regex(ee,"must be a GUID").optional(),contactEmail:l.string().trim().email().max(200).optional(),tables:l.record(v,ne)}).strict().superRefine((e,n)=>{let t=Object.keys(e.tables);t.length===0&&n.addIssue({code:"custom",message:"needs at least one table",path:["tables"]}),t.length>10&&n.addIssue({code:"custom",message:"allows at most 10 tables",path:["tables"]}),e.contactId&&e.contactEmail&&n.addIssue({code:"custom",message:"give contactId or contactEmail, not both",path:["contactEmail"]}),Object.values(e.tables).some(s=>s.self||s.contactColumns.length>0)&&!e.contactId&&!e.contactEmail&&n.addIssue({code:"custom",message:"a table uses contactColumns or self, so contactId or contactEmail says who the caller's contact is",path:["contactId"]})});function M(e){let n=e;if(typeof e=="string")try{n=JSON.parse(e)}catch{throw new Error("Invalid customerScope (MCP_CUSTOMER_SCOPE): not valid JSON. Check for trailing commas and missing quotes.")}let t=re.safeParse(n);if(!t.success)throw new Error(`Invalid customerScope:
${t.error.issues.map(o=>`  - ${o.path.join(".")||"(root)"}: ${o.message}`).join(`
`)}`);return t.data}var P=[{app:"table-browser",opener:"dataverse_open_table_browser",needs:"",calls:"table_browser_get_rows table_browser_list_tables"},{app:"fetchxml-workbench",opener:"dataverse_open_fetchxml_workbench",needs:"",calls:"fetchxml_workbench_execute fetchxml_workbench_list_attributes fetchxml_workbench_list_tables"},{app:"plugin-trace-viewer",opener:"dataverse_open_plugin_trace_viewer",needs:"",calls:"plugin_trace_viewer_get_logs"},{app:"schema-explorer",opener:"dataverse_open_schema_explorer",needs:"",calls:"schema_explorer_get_entity schema_explorer_list_tables"},{app:"rbac-inspector",opener:"dataverse_open_rbac_inspector",needs:"",calls:"rbac_inspector_get_profile_permissions rbac_inspector_get_role_privileges rbac_inspector_get_user_roles rbac_inspector_list_field_profiles rbac_inspector_list_roles rbac_inspector_list_users"},{app:"action-review",opener:"dataverse_preview_write",needs:"tool,arguments",calls:"apply_data_fix bulk_delete delete delete_attribute delete_file disassociate import_solution merge_records remove_role_from_user replace_role_privileges revoke_access undo_data_fix update_entity",deletes:"bulk_delete delete delete_attribute delete_file disassociate import_solution merge_records remove_role_from_user replace_role_privileges revoke_access"},{app:"deployment-check",opener:"dataverse_check_solution_deployment",needs:"solutionName",calls:"check_solution_deployment get_environment_variable get_plugin_trace_logs list_connection_references list_solution_components list_solutions set_workflow_state"},{app:"access-diagnosis",opener:"dataverse_diagnose_record_access",needs:"user,table,recordId",calls:"add_role_privileges diagnose_record_access grant_access"},{app:"impact-analysis",opener:"dataverse_analyze_impact",needs:"table",calls:"analyze_impact"},{app:"automation-health",opener:"dataverse_check_automation_health",needs:"",calls:"assign check_automation_health get_plugin_trace_logs get_workflow get_workflow_trace_logs list_connection_references list_workflows set_workflow_state"},{app:"security-audit",opener:"dataverse_audit_environment_security",needs:"",calls:"audit_environment_security get_audit_log get_guide get_plugin_trace_logs get_role_privileges get_user_roles open_rbac_inspector"},{app:"rights-compare",opener:"dataverse_compare_effective_rights",needs:"principals",calls:"compare_effective_rights"},{app:"environment-settings",opener:"dataverse_review_environment_settings",needs:"",calls:"apply_environment_change preview_environment_change review_environment_settings"},{app:"data-quality",opener:"dataverse_data_quality_report",needs:"table",calls:"data_quality_report"},{app:"record-timeline",opener:"dataverse_record_timeline",needs:"table,recordId",calls:"record_timeline update_entity"},{app:"visibility-matrix",opener:"dataverse_visibility_matrix",needs:"users,table",calls:"add_role_privileges diagnose_record_access grant_access visibility_matrix"},{app:"acceptance-run",opener:"dataverse_validate_acceptance_script",needs:"script",calls:"acceptance_report cleanup_acceptance_run run_acceptance_step validate_acceptance_script",deletes:"cleanup_acceptance_run"},{app:"migration-window",opener:"dataverse_preview_migration_window",needs:"tables",calls:"close_migration_window list_tables migration_window_status open_migration_window preview_migration_window"},{app:"spreadsheet-import",opener:"dataverse_preview_import",needs:"entityName,csv",calls:"apply_import preview_import undo_import",deletes:"undo_import"},{app:"test-data",opener:"dataverse_preview_test_data",needs:"tables",calls:"apply_test_data preview_purge_test_data preview_test_data purge_test_data",deletes:"purge_test_data"},{app:"operation-pipeline",opener:"dataverse_explain_operation_pipeline",needs:"table,message",calls:"explain_operation_pipeline"},{app:"data-dictionary",opener:"dataverse_build_data_dictionary",needs:"",calls:"build_data_dictionary"},{app:"config-diff",opener:"dataverse_take_config_snapshot",needs:"",calls:"compare_config_snapshots list_config_snapshots take_config_snapshot"},{app:"access-assignment",opener:"dataverse_preview_access_assignment",needs:"",calls:"apply_access_assignment list_users preview_access_assignment undo_access_assignment",deletes:"apply_access_assignment undo_access_assignment"},{app:"environment-cleanup",opener:"dataverse_scan_environment_cleanup",needs:"",calls:"apply_cleanup preview_cleanup scan_environment_cleanup",deletes:"apply_cleanup"},{app:"guided-entry",opener:"dataverse_describe_entry_form",needs:"entityName",calls:"create_entry describe_entry_form list_tables preview_record_entry"},{app:"personal-data-map",opener:"dataverse_map_personal_data",needs:"",calls:"map_personal_data"},{app:"adoption-dashboard",opener:"dataverse_adoption_dashboard",needs:"",calls:"adoption_dashboard"}],oe=e=>e?e.split(" ").map(n=>`dataverse_${n}`):[],je=new Set(P.flatMap(e=>[e.opener,...oe(e.calls)]));var D="dataverse_app_call",se="panel_file",ie=String.raw`
(function () {
  var RELAY = "${D}", FILE = "${se}";
  var frame = null, panel = "", host = null, toolInput = null, toolResult = null, ready = false, started = false;
  var mine = {}, next = 0;
  var list = document.getElementById("panels");
  var packed = list ? JSON.parse(list.textContent) : {};
  function unpack(text) {
    var bytes = Uint8Array.from(atob(text), function (c) { return c.charCodeAt(0); });
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  }
  function toHost(m) { window.parent.postMessage(m, "*"); }
  function toPanel(m) { if (frame) frame.contentWindow.postMessage(m, "*"); }
  function ask(method, params, then) {
    var id = "shell-" + (++next);
    mine[id] = then;
    toHost({ jsonrpc: "2.0", id: id, method: method, params: params });
  }
  function fail(text) { document.body.textContent = text; }
  function deliver() {
    if (!ready) return;
    if (toolInput) toPanel({ jsonrpc: "2.0", method: "ui/notifications/tool-input", params: { arguments: toolInput.arguments || {} } });
    if (toolResult) toPanel({ jsonrpc: "2.0", method: "ui/notifications/tool-result", params: toolResult });
  }
  function load(app) {
    if (started || !/^[a-z-]+$/.test(app)) return;
    started = true;
    panel = app;
    if (packed[app] && window.DecompressionStream) return void unpack(packed[app]).then(show, function () { fetchPanel(app); });
    fetchPanel(app);
  }
  function fetchPanel(app) {
    ask("resources/read", { uri: "ui://dataverse/" + app + ".html" }, function (m) {
      var content = m.result && m.result.contents && m.result.contents[0];
      if (content && typeof content.text === "string") return show(content.text);
      ask("tools/call", { name: RELAY, arguments: { app: app, tool: FILE } }, function (r) {
        var part = r.result && r.result.content && r.result.content[0];
        var text = part && typeof part.text === "string" ? part.text : "";
        if (text && !r.result.isError) return show(text);
        var why = [m.error && m.error.message, r.error ? r.error.message : text.slice(0, 300)].filter(Boolean).join(" / ");
        fail("The panel could not be loaded." + (why ? " " + why : ""));
      });
    });
  }
  function show(html) {
    frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups");
    frame.setAttribute("allow", "clipboard-write");
    frame.style.cssText = "border:0;width:100%;height:600px;display:block";
    frame.srcdoc = html;
    document.body.textContent = "";
    document.body.appendChild(frame);
  }
  function fromPanel(m) {
    if (m.method === "ui/initialize") return toPanel({ jsonrpc: "2.0", id: m.id, result: host });
    if (m.method === "ui/notifications/initialized") { ready = true; return deliver(); }
    if (m.method === "ui/notifications/size-changed" && m.params && m.params.height) frame.style.height = m.params.height + "px";
    if (m.method === "tools/call") {
      var params = { name: RELAY, arguments: { app: panel, tool: m.params.name, arguments: m.params.arguments || {} } };
      if (m.params._meta) params._meta = m.params._meta;
      return toHost({ jsonrpc: "2.0", id: m.id, method: m.method, params: params });
    }
    toHost(m);
  }
  function fromHost(m) {
    if (typeof m.id === "string" && mine[m.id] && !m.method) {
      var then = mine[m.id];
      delete mine[m.id];
      return then(m);
    }
    if (m.method === "ui/notifications/tool-input") {
      toolInput = m.params || {};
      load(String((toolInput.arguments || {}).app || ""));
      if (ready) toPanel({ jsonrpc: "2.0", method: m.method, params: { arguments: (toolInput.arguments || {}).arguments || {} } });
      return;
    }
    if (m.method === "ui/notifications/tool-input-partial") return;
    if (m.method === "ui/notifications/tool-result") toolResult = m.params;
    if (m.method === "ui/notifications/host-context-changed" && host) Object.assign(host.hostContext || (host.hostContext = {}), m.params);
    if (ready) toPanel(m);
    else if (m.id !== undefined && m.method) toHost({ jsonrpc: "2.0", id: m.id, result: {} });
  }
  // onmessage, not addEventListener: VS Code wraps the latter and reports every same-origin
  // message, the panel's included, as coming from window.parent.
  var hostWindow = null;
  window.onmessage = function (event) {
    var m = event.data;
    if (!m || m.jsonrpc !== "2.0") return;
    if (frame && event.source === frame.contentWindow) return fromPanel(m);
    // The host is window.parent, or, where that is a stand-in, whoever answered our first request.
    if (!hostWindow && typeof m.id === "string" && mine[m.id] && !m.method) hostWindow = event.source;
    if (event.source === window.parent || event.source === hostWindow) fromHost(m);
  };
  ask("ui/initialize", { protocolVersion: "2026-01-26", appInfo: { name: "mcp-dataverse-panels", version: "1.0.0" }, appCapabilities: {} }, function (m) {
    host = m.result;
    toHost({ jsonrpc: "2.0", method: "ui/notifications/initialized", params: {} });
  });
})();
`,He=`<!doctype html><html><head><meta charset="utf-8"><title>Dataverse panel</title><style>html,body{margin:0;padding:0;font:14px system-ui,sans-serif}</style></head><body>Loading the panel...<script>${ie}</script></body></html>`;var ae=["data","schema","admin","bulk","apps","customer"],L=["all","core",...ae,"entry"];function $(e){let n=(Array.isArray(e)?e:String(e??"").split(",")).map(s=>String(s).trim().toLowerCase()).filter(s=>s.length>0);if(n.length===0)return["entry"];let t=n.filter(s=>!L.includes(s));if(t.length>0)throw new Error(`Unknown toolset "${t.join('", "')}" (MCP_TOOLSET / toolset). Valid profiles: ${L.join(", ")}.`);let o=[...new Set(n)];if(o.includes("customer")&&o.length>1)throw new Error(`The "customer" toolset is exclusive: it exposes only the customer-space tools and cannot be combined with "${o.filter(s=>s!=="customer").join('", "')}" (MCP_TOOLSET / toolset).`);return o}import{AsyncLocalStorage as ce}from"node:async_hooks";var nt=new ce;var U=2e3,N=9e5;var j=i.object({environmentUrl:i.string().url("Must be a valid Dataverse environment URL").refine(e=>e.startsWith("https://"),{message:"Dataverse environment URL must use HTTPS"}).refine(e=>{try{return new URL(e).hostname.toLowerCase().endsWith(".dynamics.com")}catch{return!1}},{message:"environmentUrl must be a *.dynamics.com host"}),requestTimeoutMs:i.number().positive().default(3e4),maxRetries:i.number().min(0).max(10).default(3),maxConcurrentRequests:i.number().int().min(1).max(1e3).default(50),readOnly:i.boolean().default(!1),requireConfirmation:i.boolean().optional(),codeMode:i.enum(["read","write","delete"]).default("write"),deleteValidation:i.enum(["on","off"]).default("on"),codeMaxWrites:i.number().int().positive().optional(),toolset:i.union([i.string(),i.array(i.string())]).default("entry").transform((e,n)=>{try{return $(e)}catch(t){return n.addIssue({code:"custom",message:t instanceof Error?t.message:String(t)}),i.NEVER}}),customerScope:i.unknown().transform((e,n)=>{if(!(e==null||e===""))try{return M(e)}catch(t){return n.addIssue({code:"custom",message:t instanceof Error?t.message:String(t)}),i.NEVER}}).optional(),metadataCacheTtlMs:i.number().int().min(0).default(6e5),maxOutputChars:i.number().int().min(U).max(N).optional(),authMethod:i.enum(["device-code","client-credentials","managed-identity"]).default("device-code"),tenantId:i.string().min(1).optional(),clientId:i.string().min(1).optional(),clientSecret:i.string().min(1).optional(),managedIdentityClientId:i.string().min(1).optional()}).superRefine((e,n)=>{e.toolset.includes("customer")&&!e.customerScope&&n.addIssue({code:i.ZodIssueCode.custom,path:["customerScope"],message:"customerScope (MCP_CUSTOMER_SCOPE) is required when the toolset is 'customer'"}),e.authMethod==="client-credentials"&&(e.tenantId||n.addIssue({code:i.ZodIssueCode.custom,path:["tenantId"],message:"tenantId is required when authMethod is 'client-credentials'"}),e.clientId||n.addIssue({code:i.ZodIssueCode.custom,path:["clientId"],message:"clientId is required when authMethod is 'client-credentials'"}),e.clientSecret||n.addIssue({code:i.ZodIssueCode.custom,path:["clientSecret"],message:"clientSecret is required when authMethod is 'client-credentials'. Prefer AZURE_CLIENT_SECRET env var over storing it in config.json."}))});import{createCipheriv as le,createDecipheriv as de,createHash as q,randomBytes as F}from"crypto";import{existsSync as pe,mkdirSync as ue,readFileSync as me,writeFileSync as fe}from"fs";import{dirname as _e,join as he}from"path";import{homedir as ge}from"os";var ve=he(ge(),".mcp-dataverse",".salt");function H(){let e=[process.env.COMPUTERNAME??process.env.HOSTNAME??"",process.env.USERNAME??process.env.USER??"","mcp-dataverse-cache-v1"].join(".");return q("sha256").update(e).digest()}function ye(e){let n;function t(){if(n!==void 0)return n;try{if(pe(e)){let a=me(e,"utf-8").trim();if(/^[0-9a-f]{64}$/.test(a))return n=a,a}}catch{}return n=null,null}function o(){let a=t();if(a!==null)return a;try{let r=F(32).toString("hex");return ue(_e(e),{recursive:!0}),fe(e,r,{encoding:"utf-8",mode:384}),n=r,r}catch{return n=null,null}}function s(a){let r=[process.env.COMPUTERNAME??process.env.HOSTNAME??"",process.env.USERNAME??process.env.USER??"",a,"mcp-dataverse-cache-v2"].join(".");return q("sha256").update(r).digest()}function c(a,r,d){let f=F(16),u=le("aes-256-gcm",a,f),m=Buffer.concat([u.update(d,"utf-8"),u.final()]),_={v:r,iv:f.toString("hex"),tag:u.getAuthTag().toString("hex"),d:m.toString("hex")};return JSON.stringify(_)}function p(a,r){let d=Buffer.from(r.iv,"hex"),f=Buffer.from(r.tag,"hex"),u=Buffer.from(r.d,"hex"),m=de("aes-256-gcm",a,d);return m.setAuthTag(f),m.update(u).toString("utf-8")+m.final("utf-8")}function h(a){let r=JSON.parse(a);if(r.v!==1&&r.v!==2)throw new Error("Unknown encrypted-blob format version");return r}return{encryptForDisk(a){let r=o();return r!==null?c(s(r),2,a):c(H(),1,a)},decryptFromDisk(a){let r=h(a);if(r.v===1)return p(H(),r);let d=t();if(d===null)throw new Error("Cannot decrypt v2 blob: salt file missing. The data was encrypted on a different machine, user, or install.");return p(s(d),r)},isEncryptedBlob(a){try{let r=JSON.parse(a);return(r.v===1||r.v===2)&&typeof r.iv=="string"&&typeof r.tag=="string"&&typeof r.d=="string"}catch{return!1}}}}var C=ye(ve);function B(e){return C.encryptForDisk(e)}function y(e){return C.decryptFromDisk(e)}function V(e){return C.isEncryptedBlob(e)}var Y="config.json";function J(){let e=z(be(),".mcp-dataverse",Y),n=process.env.MCP_CONFIG_PATH??(W(e)?e:z(process.cwd(),Y)),t={};if(W(n)){let g=we(n,"utf-8");try{t=JSON.parse(g)}catch{throw new Error(`Invalid JSON in ${n}. Check for syntax errors (trailing commas, missing quotes).`)}}let o=process.env.DATAVERSE_ENV_URL??process.env.environmentUrl;o&&(t.environmentUrl=o);let s=process.env.REQUEST_TIMEOUT_MS??process.env.requestTimeoutMs;s&&(t.requestTimeoutMs=Number(s));let c=process.env.MAX_RETRIES??process.env.maxRetries;c&&(t.maxRetries=Number(c));let p=process.env.MCP_MAX_CONCURRENT_REQUESTS??process.env.maxConcurrentRequests;p&&(t.maxConcurrentRequests=Number(p));let h=process.env.MCP_READ_ONLY??process.env.readOnly;h!==void 0&&(t.readOnly=E(h));let a=process.env.MCP_REQUIRE_CONFIRMATION??process.env.requireConfirmation;a!==void 0&&(t.requireConfirmation=E(a));let r=process.env.MCP_CODE_MODE;r!==void 0&&r.trim()!==""&&(t.codeMode=r.trim().toLowerCase());let d=process.env.MCP_DELETE_VALIDATION;d!==void 0&&d.trim()!==""&&(t.deleteValidation=d.trim().toLowerCase());let f=process.env.MCP_CODE_MAX_WRITES;f!==void 0&&f.trim()!==""&&(t.codeMaxWrites=Number(f));let u=process.env.MCP_TOOLSET??process.env.toolset;u!==void 0&&u.trim()!==""&&(t.toolset=u);let m=process.env.MCP_CUSTOMER_SCOPE??process.env.customerScope;m!==void 0&&m.trim()!==""&&(t.customerScope=m);let _=process.env.MCP_METADATA_CACHE_TTL_MS??process.env.metadataCacheTtlMs;_!==void 0&&_.trim()!==""&&(t.metadataCacheTtlMs=Number(_));let b=process.env.MCP_MAX_OUTPUT_CHARS??process.env.maxOutputChars;b!==void 0&&b.trim()!==""&&(t.maxOutputChars=Number(b));let x=process.env.AUTH_METHOD??process.env.authMethod;x&&(t.authMethod=x);let O=process.env.AZURE_TENANT_ID??process.env.tenantId;O&&(t.tenantId=O);let A=process.env.AZURE_CLIENT_ID??process.env.clientId;A&&(t.clientId=A);let R=process.env.AZURE_CLIENT_SECRET??process.env.clientSecret;if(R)t.clientSecret=R;else if(typeof t.clientSecret=="string"&&V(t.clientSecret))try{t.clientSecret=y(t.clientSecret)}catch{throw new Error("Failed to decrypt clientSecret from config.json. The config may have been created on a different machine or user account. Re-run 'npx mcp-dataverse install' or set AZURE_CLIENT_SECRET env var.")}let k=process.env.AZURE_MANAGED_IDENTITY_CLIENT_ID??process.env.managedIdentityClientId;k&&(t.managedIdentityClientId=k);let T=j.safeParse(t);if(!T.success)throw new Error(`Invalid configuration:
${T.error.issues.map(g=>`  - ${g.path.join(".")}: ${g.message}`).join(`
`)}`);return T.data}import{PublicClientApplication as Te}from"@azure/msal-node";import{existsSync as Ee,mkdirSync as Ce,readFileSync as Se,renameSync as K,writeFileSync as xe}from"fs";import{homedir as Oe}from"os";import{join as S}from"path";import{exec as Ae}from"child_process";import{platform as X}from"process";function G(e){let n=X==="win32"?`echo|set /p="${e}"| clip`:X==="darwin"?`printf '%s' '${e}' | pbcopy`:`printf '%s' '${e}' | xclip -selection clipboard 2>/dev/null || printf '%s' '${e}' | xsel --clipboard 2>/dev/null`;Ae(n,()=>{})}var Re="1950a258-227b-4e31-a9cf-717495945fc2",ke=S(Oe(),".mcp-dataverse"),Z=S(ke,"msal-cache.json"),Ie=300*1e3;function Me(e){if(!Ee(e))return null;let n=Se(e,"utf-8"),t;try{t=y(n)}catch{t=n}try{return JSON.parse(t),t}catch(o){let s=`${e}.unreadable-${Date.now()}`;try{K(e,s)}catch{}return process.stderr.write(`
[mcp-dataverse] Token cache unreadable (${o instanceof Error?o.message:String(o)}); moved to ${s}. You will be asked to sign in once.
`),null}}function Pe(e,n){Ce(S(e,".."),{recursive:!0});let t=`${e}.${process.pid}.${Date.now()}.tmp`;xe(t,B(n),{encoding:"utf-8",mode:384}),K(t,e)}function De(){return{beforeCacheAccess:async e=>{let n=Me(Z);if(n!==null)try{e.tokenCache.deserialize(n)}catch(t){process.stderr.write(`
[mcp-dataverse] Token cache could not be loaded: ${t instanceof Error?t.message:String(t)}
`)}},afterCacheAccess:async e=>{e.cacheHasChanged&&Pe(Z,e.tokenCache.serialize())}}}var w=class{environmentUrl;pca;cachedToken=null;tokenExpiresAt=0;pendingAuth=null;backgroundAuthFlow=null;activeDeviceCode=null;constructor(n){this.environmentUrl=n.replace(/\/$/,""),this.pca=new Te({auth:{clientId:Re,authority:"https://login.microsoftonline.com/common"},cache:{cachePlugin:De()}})}async getToken(){let n=Date.now();return this.cachedToken!==null&&this.tokenExpiresAt>n+6e4?this.cachedToken:this.pendingAuth!==null?this.pendingAuth:(this.pendingAuth=this.refreshToken().finally(()=>{this.pendingAuth=null}),this.pendingAuth)}invalidateToken(){this.cachedToken=null,this.tokenExpiresAt=0}async isAuthenticated(){try{return await this.getToken(),!0}catch{return!1}}async setupViaDeviceCode(){await this.runDeviceCodeFlowBlocking()}async refreshToken(){let n=await this.pca.getAllAccounts();if(n.length>0)try{return await this.acquireSilently()}catch{process.stderr.write(`
[mcp-dataverse] Session expired \u2014 initiating re-authentication.
`)}return this.authenticateViaDeviceCode(n.length===0?"first-time":"session-expired")}async authenticateViaDeviceCode(n){if(this.backgroundAuthFlow)try{return await this.acquireSilently()}catch{}let t=null,o=new Promise(s=>{t=s});if(!this.backgroundAuthFlow){this.activeDeviceCode=null,this.backgroundAuthFlow=this.pca.acquireTokenByDeviceCode({scopes:[`${this.environmentUrl}/.default`],deviceCodeCallback:c=>{G(c.userCode),this.activeDeviceCode={userCode:c.userCode,verificationUri:c.verificationUri},t?.(),t=null,process.stderr.write(`
[mcp-dataverse] Sign in required

  1. Open ${c.verificationUri} in your browser
     (use the browser profile linked to your Power Platform account)
  2. Paste the code: ${c.userCode}  (already copied to your clipboard)
  3. Sign in with your work account

`)}}).then(c=>{c&&(this.cacheResult(c),process.stderr.write(`
[mcp-dataverse] Authenticated \u2713  Token cached.

`))}).catch(c=>{let p=c instanceof Error?c.message:String(c);process.stderr.write(`
[mcp-dataverse] Background auth failed: ${p}
`)}).finally(()=>{this.backgroundAuthFlow=null,this.activeDeviceCode=null});let s;await Promise.race([o,this.backgroundAuthFlow,new Promise(c=>{s=setTimeout(c,2e4)})]),clearTimeout(s)}if(this.activeDeviceCode!==null){let{userCode:s,verificationUri:c}=this.activeDeviceCode,p=n==="first-time"?"First-time sign-in required to connect to Dataverse.":"Your Dataverse session has expired. Please sign in again.";throw new Error(`${p}

  1. Open this URL in your browser:
     ${c}

  2. Enter the code: ${s}  (already copied to your clipboard)

  3. Sign in with your organizational (work/school) account

Authentication is running in the background. Once you have signed in, retry this command.`)}throw new Error(`Authentication required but could not reach the Microsoft sign-in service.
Check your network connection and retry.

Alternatively, pre-authenticate via the terminal:
  npx -p mcp-dataverse mcp-dataverse-auth ${this.environmentUrl}
Then restart the MCP server.`)}async acquireSilently(){let n=await this.pca.getAllAccounts();if(n.length===0)throw new Error("No account found in cache after authentication.");let t=await this.pca.acquireTokenSilent({scopes:[`${this.environmentUrl}/.default`],account:n[0]});if(!t?.accessToken)throw new Error("Token acquisition returned an empty access token.");return this.cacheResult(t),t.accessToken}async runDeviceCodeFlowBlocking(){let n=await Promise.race([this.pca.acquireTokenByDeviceCode({scopes:[`${this.environmentUrl}/.default`],deviceCodeCallback:t=>{G(t.userCode),process.stderr.write(`
[mcp-dataverse] Sign in required

  1. Open ${t.verificationUri} in your browser
     (use the browser profile linked to your Power Platform account)
  2. Paste the code: ${t.userCode}  (already copied to your clipboard)
  3. Sign in with your work account

`)}}),new Promise((t,o)=>setTimeout(()=>o(new Error("Authentication timed out after 5 minutes. Please try again.")),Ie))]);n&&(this.cacheResult(n),process.stderr.write(`
[mcp-dataverse] Authenticated \u2713  Token cached \u2014 no sign-in needed next time.

`))}cacheResult(n){this.cachedToken=n.accessToken,this.tokenExpiresAt=n.expiresOn?.getTime()??Date.now()+3300*1e3}};async function Le(){process.stderr.write(`MCP Dataverse \u2014 One-time Authentication Setup
`),process.stderr.write(`\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
`);let e=process.argv[2];e&&(process.env.DATAVERSE_ENV_URL=e);let n;try{n=J()}catch{process.stderr.write(`Environment URL is required.
Usage: npx -p mcp-dataverse mcp-dataverse-auth https://yourorg.crm.dynamics.com
Or set DATAVERSE_ENV_URL before running.
`),process.exit(1)}process.stderr.write(`Environment : ${n.environmentUrl}
`),process.stderr.write(`Token cache : ~/.mcp-dataverse/msal-cache.json

`),process.stderr.write(`A browser window will open. Sign in with your Microsoft account.

`),await new w(n.environmentUrl).setupViaDeviceCode(),process.stderr.write(`
\u2713 Authentication successful!
  Token cached in ~/.mcp-dataverse/msal-cache.json

  Restart the MCP server in VS Code to apply.
`)}Le().catch(e=>{process.stderr.write(`
Setup failed: ${e instanceof Error?e.message:String(e)}
`),process.exit(1)});
