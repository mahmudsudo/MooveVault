import http from 'node:http';
import { readFileSync } from 'node:fs';
import { evaluatePayment } from './policy.js';
const policy = { assets: ['USDC'], recipients: ['@vendor'], maxAmount: 25 };
const requests = [];
const page = readFileSync(new URL('./index.html', import.meta.url));
http.createServer(async (req,res) => {
  const json = (status, body) => { res.writeHead(status, {'Content-Type':'application/json'}); res.end(JSON.stringify(body)); };
  if (req.method === 'GET' && req.url === '/') { res.writeHead(200, {'Content-Type':'text/html'}); return res.end(page); }
  if (req.method === 'GET' && req.url === '/api/requests') return json(200, requests);
  if (req.method === 'POST' && req.url === '/api/requests') {
    let body = ''; for await (const chunk of req) { body += chunk; if (body.length > 4096) return json(413,{error:'Too large'}); }
    try {
      const input = JSON.parse(body);
      const result = evaluatePayment(input,policy);
      const record = {id: requests.length+1, amount:input.amount, asset:input.asset, recipient:input.recipient, ...result, status:result.allowed?'pending_approval':'rejected'};
      requests.push(record); return json(201,record);
    } catch { return json(400,{error:'Invalid request'}); }
  }
  return json(404,{error:'Not found'});
}).listen(process.env.PORT || 10000,'0.0.0.0');
