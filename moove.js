// Server-side quote adapter. Never signs or broadcasts transactions.
export async function quoteSend(record, env=process.env, fetcher=fetch) {
 if(record.status!=='approved_demo') throw Error('Owner approval required');
 for(const key of ['MOOVE_API_KEY','MOOVE_FROM_ADDRESS','MOOVE_FROM_CHAIN_ID','MOOVE_TO_CHAIN_ID','MOOVE_FROM_TOKEN','MOOVE_TO_TOKEN','MOOVE_RECIPIENT']) if(!env[key]) throw Error('Missing '+key);
 if(record.recipient!==env.MOOVE_RECIPIENT || record.asset!=='USDC') throw Error('Recipient or asset not configured');
 const response=await fetcher('https://api.moove.xyz/v1/quote/send',{method:'POST',headers:{'Content-Type':'application/json','X-API-Key':env.MOOVE_API_KEY},body:JSON.stringify({fromAmount:String(record.amount),fromChainId:env.MOOVE_FROM_CHAIN_ID,toChainId:env.MOOVE_TO_CHAIN_ID,fromTokenAddress:env.MOOVE_FROM_TOKEN,toTokenAddress:env.MOOVE_TO_TOKEN,fromAddress:env.MOOVE_FROM_ADDRESS,toAddress:record.recipient}),signal:AbortSignal.timeout(20000)});
 if(!response.ok) throw Error('Moove quote failed ('+response.status+')');
 return await response.json();
}
