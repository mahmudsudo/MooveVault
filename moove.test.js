import test from 'node:test';
import assert from 'node:assert/strict';
import {quoteSend} from './moove.js';
const record={status:'approved_demo',amount:10,asset:'USDC',recipient:'@vendor'};
const env={MOOVE_API_KEY:'test',MOOVE_FROM_ADDRESS:'source',MOOVE_FROM_CHAIN_ID:'1',MOOVE_TO_CHAIN_ID:'1',MOOVE_FROM_TOKEN:'token',MOOVE_TO_TOKEN:'token',MOOVE_RECIPIENT:'@vendor'};
test('requires approval',async()=>assert.rejects(()=>quoteSend({...record,status:'pending_approval'},env)));
test('requires configured recipient',async()=>assert.rejects(()=>quoteSend({...record,recipient:'@other'},env)));
test('quotes unsigned send',async()=>{let called=false;const result=await quoteSend(record,env,async(url,opts)=>{called=true;assert.equal(url,'https://api.moove.xyz/v1/quote/send');assert.equal(JSON.parse(opts.body).fromAmount,'10');return {ok:true,json:async()=>({steps:[]})}});assert.equal(called,true);assert.deepEqual(result,{steps:[]});});
test('propagates provider failure',async()=>assert.rejects(()=>quoteSend(record,env,async()=>({ok:false,status:403}))));
