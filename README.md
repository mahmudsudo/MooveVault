# MooveVault

Policy-controlled payment requests for AI agents, built for the Moove Developer Program.

## What works
- Agent submits a request; policy limits asset, recipient and amount.
- Owner authenticates, reviews, approves or rejects.
- Requests and audit events are stored in a local JSON file.
- The optional Moove quote adapter is present, but is not needed to run the free demo.

**Demo mode only: no funds are moved.** A quote is not settlement. Signing and broadcasting require an external wallet and are not implemented. Do not use this prototype for custody or production payments.

## Run locally
Node 20+:
```sh
npm install
npm test
OWNER_TOKEN="$(openssl rand -hex 32)" AGENT_TOKEN="$(openssl rand -hex 32)" npm start
```
Open http://localhost:10000. Enter the agent token to submit, and owner token to review. Keep tokens private and use HTTPS outside localhost.

## Deploy on Render free
1. In Render, choose **New → Blueprint** and connect this repository.
2. Render reads `render.yaml` and creates the free web service.
3. After the first deploy, open the service's **Environment** tab and copy the generated `OWNER_TOKEN` and `AGENT_TOKEN` values into a password manager.
4. Open the public service URL and use the dashboard.

**Free-tier limitation:** the free web service has an ephemeral filesystem and may sleep when idle. Request history can disappear after a restart, redeploy, or instance replacement. This is acceptable for the temporary demo, but not for real payment records. Persistent storage requires moving to a paid service or an external database. Do not enter real payment credentials or secrets into the dashboard.

## Optional Moove quote adapter
The demo runs without a Moove API key. The quote endpoint only activates when the required server-side environment variables are configured. Do not add the API key until we have verified the exact official Moove endpoint, request schema, recipient format, and required scopes. Never put the key in frontend code or commit it to GitHub.

## Production work still required
Verify the official Moove API integration; implement wallet signing, transaction broadcast and settlement reconciliation; replace local JSON storage with a database; add rate limiting and stronger authorization; and complete security review.
