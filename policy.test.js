import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePayment } from './policy.js';
const policy = { assets: ['USDC'], recipients: ['@vendor'], maxAmount: 25 };
const request = { amount: 10, asset: 'USDC', recipient: '@vendor' };
test('valid requests still require owner approval', () => {
  assert.deepEqual(evaluatePayment(request, policy), {allowed:true, requiresApproval:true, reason:'Owner approval required'});
});
test('rejects invalid amounts, assets, recipients and over-limit requests', () => {
  for (const change of [{amount:0},{amount:-1},{amount:NaN},{amount:26},{asset:'ETH'},{recipient:'@other'}]) {
    assert.equal(evaluatePayment({...request,...change},policy).allowed,false);
  }
});
