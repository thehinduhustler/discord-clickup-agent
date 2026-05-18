# Setup Guide — Discord → ClickUp AI Sprint Agent

> Time required: **20-30 minutes** · Cost: ~$0.01/message processed (Claude API) · No subscriptions.

This guide assumes you've imported `workflow.json` into n8n. Follow the steps in order — each one takes 2-5 min.

---

## What you'll need before starting

- [ ] An n8n instance (cloud or self-hosted, either works)
- [ ] A Discord server you own/admin
- [ ] A ClickUp account with at least one Space and List
- [ ] An Anthropic API key (https://console.anthropic.com)
- [ ] About 30 min of focus

---

## Step 1 — Import the workflow (1 min)

1. In n8n, click **Workflows → Import from File**
2. Select `workflow.json`
3. You should see 12 nodes in a chain. They'll all show red error badges (missing credentials) — that's expected, we'll fix in the next steps.

---

## Step 2 — Set up the Anthropic credential (3 min)

1. Click the **Anthropic Chat Model** node
2. Under "Credential for Anthropic API," click **Create New**
3. Paste your Anthropic API key
4. Name it `Anthropic API` and save
5. Optional: change the model in the same node from `claude-sonnet-4-5` to whichever model fits your budget. Cheaper alternatives: `claude-haiku-4-5`.

---

## Step 3 — Set up the ClickUp credential (5 min)

### 3a. Get your ClickUp API token
1. Go to ClickUp → click your avatar → **Settings → Apps → API Token**
2. Copy your **Personal API Token** (starts with `pk_`)

### 3b. Get the List ID where tasks should be created
1. Open ClickUp in your browser
2. Navigate to the List you want tasks created in
3. Look at the URL — the number after `/li/` is your List ID
   - Example: `https://app.clickup.com/2345678/v/li/901234567` → list ID is `901234567`

### 3c. Wire them into n8n
1. Click the **Create ClickUp Task** node
2. Under "Credential for HTTP Header Auth," click **Create New**
3. Set:
   - **Name:** `Authorization`
   - **Value:** paste your ClickUp token (no "Bearer" prefix, just the token)
4. Name the credential `ClickUp API Token` and save
5. In the node URL, the `{{ $env.CLICKUP_LIST_ID }}` will read from n8n's environment variable. Set it via:
   - **n8n Cloud:** Settings → Variables → add `CLICKUP_LIST_ID` = your list ID
   - **Self-hosted:** add `CLICKUP_LIST_ID=901234567` to your `.env` and restart n8n

---

## Step 4 — Set up the Discord credential (5 min)

### 4a. Create a Discord application + bot
1. Go to https://discord.com/developers/applications
2. **New Application** → name it (e.g. "Sprint Agent")
3. Sidebar → **Bot** → **Add Bot** → confirm
4. Under "Token," click **Reset Token** and copy the new token
5. Toggle ON: **Message Content Intent** (required for reading message text)

### 4b. Invite the bot to your server
1. Sidebar → **OAuth2 → URL Generator**
2. Check scopes: `bot`, `applications.commands`
3. Check bot permissions: `View Channels`, `Send Messages`, `Read Message History`, `Embed Links`
4. Copy the generated URL → open in browser → select your server → Authorize

### 4c. Get the Public Key (for webhook verification)
1. Sidebar → **General Information**
2. Copy the **Public Key** (we'll use this in Step 6 to verify Discord pings)

### 4d. Wire the bot token into n8n
1. Click the **Reply in Discord** node
2. Create credential **HTTP Header Auth** named `Discord Bot Token`:
   - **Name:** `Authorization`
   - **Value:** `Bot <paste_token_here>` (literally the word "Bot" then a space, then the token)

---

## Step 5 — Activate the workflow (1 min)

1. Top right of n8n editor → toggle **Inactive → Active**
2. Click on the **Discord Webhook (Inbound)** node — note the **Production URL** (looks like `https://your-n8n.com/webhook/discord-clickup-agent`)
3. Copy it — you'll paste it into Discord next

---

## Step 6 — Point Discord at the webhook (3 min)

There are two ways to feed Discord messages into the agent. Pick one:

### Option A: Slash command (recommended — clean UX)
1. In the Discord Developer Portal → your app → **General Information** → set **Interactions Endpoint URL** to your n8n webhook URL from Step 5
2. Save → Discord will ping the endpoint to verify; the workflow handles this automatically.
3. Register a slash command (e.g. `/ticket`) via Discord's API or a one-time HTTP request.
4. Users type `/ticket <message>` and the agent processes it.

### Option B: Read all channel messages (simpler, more verbose)
1. Use a small bridge script (Node.js, ~30 lines) that listens to your bot's `messageCreate` event and POSTs each message to your n8n webhook.
2. Sample bridge in `examples/bridge.js`.

---

## Step 7 — Test it (2 min)

1. In Discord, post a test message like:
   > "The login page is showing a 500 error after the latest deploy. Customers are blocked."
2. Within 5-10 seconds you should see:
   - A new task in your ClickUp list with title, description, severity, tags
   - A bot reply in Discord confirming the task was created

---

## Customizing the AI

Open `prompts/classify.md`. The Claude system prompt + classification rules live there. Common customizations:

- **Add custom severity rules** for your industry (e.g. "billing issues are always critical")
- **Add custom tags** by editing the components example list
- **Skip more aggressively** — change the prompt to skip more "noise" by default

The prompt is also embedded directly in the **Classify with Claude** node, so you can tune it in the n8n UI without restarting anything.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Discord verification fails | Double-check the **Public Key** matches, and confirm the workflow is **Active** in n8n |
| Claude returns non-JSON | The "Build ClickUp Task" node skips gracefully and logs the raw output to execution data — check the failed execution in n8n |
| ClickUp 401 unauthorized | Your token isn't in the right format. Should be `pk_xxx`, no Bearer prefix |
| Discord 403 in Reply node | Bot doesn't have **Send Messages** permission in that channel — re-check the invite URL |
| Bot doesn't see messages | **Message Content Intent** is toggled OFF — go re-enable it in the Developer Portal |

---

## Cost estimate

Per Discord message classified:
- Claude Sonnet 4.5: ~500 input tokens + ~200 output = **~$0.005-0.01**
- For 1000 messages/month: roughly $5-10/mo in Claude costs
- n8n Cloud: $20/mo starter plan supports thousands of executions
- Self-hosted: free if you already run n8n

Total: ~$5-30/mo for a team-sized rollout.

---

## License & support

MIT license — you own this template forever, customize it however you want, resell variants if you build something better.

For support, see the GitHub repo's Issues tab, or hire the template author for a custom version: https://github.com/thehinduhustler
