# MooveVault

Policy-controlled payment requests for AI agents, built for the Moove Developer Program.

## What works
- Agent submits a request; policy limits asset, recipient and amount.
- Owner authenticates, reviews, approves or rejects.
- Requests and audit events persist on disk.
- Approved requests can request an unsigned Moove send quote using server-side credentials.

**No funds are moved by this app.** A quote is not settlement. Signing and broadcasting require an external wallet and are not implemented. The app does not claim a transaction is settled. See [Moove quote documentation](https://skmtc.dev/moove/apis/moove-payments-api/docs/v1/quote/send/post).

## Run locally
Node 20+:
```sh
npm test
OWNER_TOKEN="$(openssl rand -hex 32)" AGENT_TOKEN="$(openssl rand -hex 32)" npm start
```
For interactive use, set and retain your own distinct random tokens in the environment. Open http://localhost:10000. Enter the agent token to submit, and owner token to review. Never commit tokens. Use HTTPS outside localhost.

## Render
Use the included render.yaml Blueprint. It provisions a persistent disk (paid service may be required) and generates separate tokens. Set environment variables in the dashboard. A single instance is required: the JSON store is not a distributed database. Do not deploy this prototype for production custody.

## Optional Moove quotes
Set MOOVE_API_KEY (with send:quote scope), MOOVE_FROM_ADDRESS (a signature-connected wallet), MOOVE_FROM_CHAIN_ID, MOOVE_TO_CHAIN_ID, MOOVE_FROM_TOKEN, MOOVE_TO_TOKEN, and MOOVE_RECIPIENT. The recipient must be @vendor to match the demo policy, or update policy.js to your intended recipient before deployment. Configure the actual USDC token addresses and matching chains; do not assume a symbol uniquely identifies a token. Quotes are unsigned and returned only to the authenticated owner. No signing keys are accepted.

## Remaining production work
Real wallet signing and transaction validation, broadcast and settlement reconciliation, stronger identity and authorization, rate limiting, database concurrency, monitoring and security review. Live Moove credentials and a connected wallet are required to verify the integration end to end.
