import{parentPort as M,workerData as C}from"node:worker_threads";import{newQuickJSWASMModuleFromVariant as $,newVariant as E}from"quickjs-emscripten-core";import O from"@jitl/quickjs-wasmfile-release-sync";const N=`(() => {
const host = __host, emit = __log, S = JSON.stringify, P = JSON.parse;
delete globalThis.__host; delete globalThis.__log;
const call = async (tool, args) => P(await host(String(tool), S(args === undefined ? {} : args)));
const text = (v) => { if (typeof v === 'string') return v; try { const s = S(v); return s === undefined ? String(v) : s; } catch { return String(v); } };
const log = (...a) => emit(a.map(text).join(' ').slice(0, 1000));
const shape = (v, depth = 0) => {
  if (v === null) return 'null';
  if (Array.isArray(v)) return v.length === 0 ? '[]' : '[' + v.length + ' x ' + (depth > 3 ? '...' : shape(v[0], depth + 1)) + ']';
  if (typeof v !== 'object') return typeof v;
  if (depth > 3) return '{...}';
  const keys = Object.keys(v);
  return '{' + keys.slice(0, 30).map((k) => k + ': ' + shape(v[k], depth + 1)).join(', ') + (keys.length > 30 ? ', ...' : '') + '}';
};
const rowsOf = (d) => {
  if (Array.isArray(d)) return d;
  if (!d || typeof d !== 'object') return null;
  if (d.page && ('oneToMany' in d || 'manyToOne' in d || 'manyToMany' in d)) {
    return ['oneToMany', 'manyToOne', 'manyToMany'].flatMap((k) => (d[k] || []).map((r) => ({ kind: k, ...r })));
  }
  return d.value || d.records || d.results || d.Attributes || null;
};
const SKIP = ['dataverse_list_tables', 'dataverse_get_table_metadata', 'dataverse_get_relationships'];
const callAll = async (tool, args = {}, options = {}) => {
  const max = options.max || 5000;
  let name = String(tool), input = { ...args };
  if (name === 'dataverse_query' && !input.apply) {
    if (input.count) throw new Error('callAll: drop count, count the returned rows instead');
    name = 'dataverse_retrieve_multiple_with_paging';
    if (input.top) input.maxTotal = input.top;
    delete input.top;
  }
  if (name === 'dataverse_retrieve_multiple_with_paging') input.maxTotal = Math.min(input.maxTotal || max, max);
  if (name === 'dataverse_execute_fetchxml') input.fetchAll = true;
  const paged = SKIP.includes(name);
  let rows = [], first;
  for (;;) {
    const data = await call(name, paged ? { ...input, skip: (input.skip || 0) + rows.length } : input);
    if (data && data.pending) return data;
    const page = rowsOf(data);
    if (page === null) throw new Error('callAll: ' + name + ' does not return a list; use call()');
    if (!paged) {
      if (data && data._truncated) throw new Error('callAll: result of ' + name + ' was truncated; select fewer columns or filter');
      if (input.maxTotal && page.length >= input.maxTotal) log('callAll: stopped at ' + input.maxTotal + ' rows, there may be more');
      return page.slice(0, max);
    }
    const head = page.length ? S(page[0]) : undefined;
    if (page.length === 0 || head === first) return rows;
    first = head;
    rows = rows.concat(page);
    if (rows.length >= max) { log('callAll: stopped at ' + max + ' rows, there may be more'); return rows.slice(0, max); }
    if (data.page && data.page.nextSkip === null) return rows;
  }
};
globalThis.call = call; globalThis.callAll = callAll; globalThis.shape = shape; globalThis.log = log;
globalThis.console = { log, info: log, warn: log, error: log, debug: log };
globalThis.__run = (f) => f().then((v) => { const s = S(v === undefined ? null : v); return s === undefined ? 'null' : s; });
})()`,{code:J,limits:a}=C,v=l=>M.postMessage(l);let _=!1;function o(l){_||(_=!0,v({type:"done",...l}))}async function D(){const u=(await $(E(O,{wasmMemory:new WebAssembly.Memory({initial:256,maximum:Math.ceil(a.wasmBytes/65536)})}))).newRuntime();u.setMemoryLimit(a.memoryBytes),u.setMaxStackSize(a.stackBytes);let x=0,p=0,c=!1;const b=()=>x+(p?Date.now()-p:0);u.setInterruptHandler(()=>(b()>a.cpuMs&&(c=!0),c));const t=u.newContext(),f=e=>{p=Date.now();try{return e()}finally{x+=Date.now()-p,p=0}},d=new Map;let h=0,g=0,S;const j=t.newFunction("__host",(e,r)=>{const n=t.newPromise(),s=w=>{const A=t.newError(w);return n.reject(A),A.dispose(),n.handle};if(++h>a.maxCalls+1)return s(`call limit of ${a.maxCalls} reached`);const i=t.getProp(r,"length").consume(w=>t.getNumber(w));return i>a.maxArgsChars?s(`arguments too large (${i} characters)`):(d.set(h,n),v({type:"call",id:h,tool:t.getString(e).slice(0,100),args:t.getString(r)}),n.handle)});t.setProp(t.global,"__host",j);const P=t.newFunction("__log",e=>{if(g>a.maxLogChars)return;const r=t.getString(e).slice(0,a.maxLogChars-g);g+=r.length+1,v({type:"log",text:r,full:g>=a.maxLogChars})});t.setProp(t.global,"__log",P),t.unwrapResult(t.evalCode(N,"helpers.js")).dispose();const y=e=>{let r;try{r=t.dump(e)}catch{return{error:"script failed (the error could not be read: memory limit)"}}if(r&&typeof r=="object"){const n=/script\.js:(\d+)/.exec(String(r.stack??""))?.[1];return{error:`${r.name??"Error"}: ${r.message??""}`.slice(0,1e3),...n&&Number(n)>1?{line:Number(n)-1}:{}}}return{error:String(r).slice(0,1e3)}},m=()=>({kind:"cpu",error:`script used more than ${a.cpuMs} ms of CPU time`});function k(){for(;;){const s=f(()=>u.executePendingJobs(200));if(s.error)return o(c?m():y(s.error));if(c||b()>a.cpuMs)return o(m());if(s.value===0)break}const e=t.getPromiseState(S);if(e.type==="rejected")return o(y(e.error));if(e.type==="pending"){d.size===0&&o({kind:"stuck",error:"the script awaits a promise that can never settle"});return}if(e.notAPromise)return o({error:"the script did not return a JSON value"});const r=e.value;if(t.typeof(r)!=="string")return o({error:"the script did not return a JSON value"});const n=t.getProp(r,"length").consume(s=>t.getNumber(s));if(n>a.maxResultChars)return o({kind:"big",error:`result is ${n} characters, the limit is ${a.maxResultChars}`});o({json:t.getString(r)})}const T=e=>o(c?m():{error:`the engine stopped the script (memory or stack limit): ${String(e?.message??e).slice(0,100)}`});M.on("message",({id:e,json:r,error:n})=>{const s=d.get(e);if(!(!s||_)){d.delete(e);try{f(()=>{const i=n===void 0?t.newString(r):t.newError(n);n===void 0?s.resolve(i):s.reject(i),i.dispose()}),k()}catch(i){T(i)}}});try{const e=f(()=>t.evalCode(`__run(async () => {
${J}
})`,"script.js"));if(e.error)return o(c?m():y(e.error));S=e.value,k()}catch(e){T(e)}}D().catch(l=>o({error:`the engine could not run the script: ${String(l?.message??l).slice(0,200)}`}));
