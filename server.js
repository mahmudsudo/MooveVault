import http from 'node:http';
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { quoteSend } from './moove.js';
import { evaluatePayment } from './policy.js';
const policy = { assets: ['USDC'], recipients: ['@vendor'], maxAmount: 25 };
const token = process.env.OWNER_TOKEN;
const agent = process.env.AGENT_TOKEN;
const file = process.env.DATA_FILE || './data/requests.json';
const page = readFileSync(new URL('./index.html', import.meta.url));
function load() { return existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : []; }
function save(records) { mkdirSync(dirname(file),{recursive:true}); writeFileSync(file+'.tmp',JSON.stringify(records,null,2),{mode:0o600}); renameSync(file+'.tmp',file); }
function auth(req, secret) { if (!secret || secret.length < 24) return false; const a=Buffer.from(req.headers.authorization || ''), b=Buffer.from('Bearer '+secret); return a.length===b.length && timingSafeEqual(a,b); }
function audit(record, event) { record.audit.push({event,at:new Date().toISOString()}); }
http.createServer(async (req,res) => {
 const json=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body));};
 try {
 if(req.method==='GET' && req.url==='/') {res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});return res.end(page);}
 if(req.method==='GET' && req.url==='/health') return json(200,{ok:true,mode:'demo',ownerConfigured:!!token && token.length>=24,agentConfigured:!!agent && agent.length>=24});
 if(req.method==='GET' && req.url==='/api/requests') {if(!auth(req,token)) return json(401,{error:'Owner authentication required'});return json(200,load());}
 if(req.method==='POST' && req.url==='/api/requests') {
 if(!auth(req,agent) && !auth(req,token)) return json(401,{error:'Authentication required'});
 let body='';for await(const chunk of req){body+=chunk;if(body.length>4096)return json(413,{error:'Too large'});}
 let input;try{input=JSON.parse(body);}catch{return json(400,{error:'Invalid JSON'});}
 if(!input || typeof input!=='object')return json(400,{error:'Invalid request'});
 const result=evaluatePayment(input,policy);
 const record={id:randomUUID(),amount:input.amount,asset:input.asset,recipient:input.recipient,...result,status:result.allowed?'pending_approval':'rejected',mode:'demo',audit:[]};
 audit(record,'submitted'); const records=load();records.push(record);save(records);return json(201,record);
 }
 const qm=req.url?.match(/^\/api\/requests\/([a-f0-9-]+)\/quote$/);
 if(req.method==='POST' && qm){
 if(!auth(req,token))return json(401,{error:'Owner authentication required'});
 const records=load(), record=records.find(r=>r.id===qm[1]);
 if(!record)return json(404,{error:'Not found'});
 if(record.status!=='approved_demo')return json(409,{error:'Approval required'});
 try { const quote=await quoteSend(record); audit(record,'unsigned_quote_requested');save(records);return json(200,{quote,notice:'Unsigned quote only; no funds moved'}); }
 catch(e){return json(502,{error:e.message});}
 }
 const match=req.url?.match(/^\/api\/requests\/([a-f0-9-]+)\/(approve|reject)$/);
 if(req.method==='POST' && match) {
 if(!auth(req,token))return json(401,{error:'Owner authentication required'});
 const records=load(), record=records.find(r=>r.id===match[1]);
 if(!record)return json(404,{error:'Not found'});
 if(record.status!=='pending_approval')return json(409,{error:'Not pending'});
 record.status=match[2]==='approve'?'approved_demo':'rejected';audit(record,match[2]);save(records);return json(200,record);
 }
 return json(404,{error:'Not found'});
 } catch {return json(500,{error:'Storage or server error'});}
}).listen(process.env.PORT || 10000,'0.0.0.0');
