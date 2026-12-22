import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluatePayment} from './policy.js';
const policy={assets:['USDC'],recipients:['@vendor'],maxAmount:25};
const req={amount:10,asset:'USDC',recipient:'@vendor'};
test('allowed request requires approval',()=>assert.equal(evaluatePayment(req,policy).requiresApproval,true));
for(const [field,value] of [['amount',26],['amount',0],['amount',-1],['amount',NaN],['asset','ETH'],['recipient','@other']])test('reject '+field+' '+value,()=>assert.equal(evaluatePayment({...req,[field]:value},policy).allowed,false));
test('limit inclusive',()=>assert.equal(evaluatePayment({...req,amount:25},policy).allowed,true));
