# Discord → ClickUp AI Sprint Agent

> An n8n workflow + Claude API agent that turns natural-language Discord messages into structured ClickUp tasks.

## What it does

When someone types in a `#sprint-ideas` Discord channel:

> "Hey, the dashboard is showing stale data after the last deploy — looks like the cache isn't being invalidated. Probably needs the same fix we did for the search index."

…this agent:

1. 🤖 **Reads** the message via Discord bot
2. 🧠 **Classifies** it with Claude (`bug` / `feature` / `question` / `chore`)
3. 📋 **Extracts** structured fields: title, description, severity, affected component, suggested next step
4. ✅ **Creates** a ClickUp task in the right list with the right tags
5. 💬 **Replies** in Discord with the ClickUp link and a 1-line summary

End result: your team brain-dumps in Discord like normal, and your project board stays clean automatically.

## Why this exists

Project managers spend ~5 hours/week translating chat noise into tickets. This automates that translation while keeping the human in the loop (a quick reaction emoji in Discord can override the AI's classification).

## Stack

| Piece | Tool |
|---|---|
| Trigger | Discord bot (discord.js) |
| Orchestration | n8n |
| AI classification | Claude API (anthropic SDK) |
| Task system | ClickUp API |
| Storage (optional) | Postgres for replay/audit |

## Quick start

```bash
# 1. Clone
git clone https://github.com/thehinduhustler/discord-clickup-agent
cd discord-clickup-agent

# 2. Configure
cp .env.example .env
# fill in: DISCORD_BOT_TOKEN, ANTHROPIC_API_KEY, CLICKUP_API_TOKEN, CLICKUP_LIST_ID

# 3. Import the n8n workflow
# Open n8n → Workflows → Import from File → select workflow.json

# 4. Follow SETUP.md to wire credentials, then activate and send a test message
```

## Files

- `workflow.json` — the n8n workflow (12 nodes, importable)
- `SETUP.md` — step-by-step setup guide (20-30 min, non-technical-friendly)
- `prompts/classify.md` — the Claude prompt for classification (tunable)
- `examples/bridge.js` — optional Discord→n8n bridge script if you don't want slash commands
- `examples/test-payload.json` — sample POST body to test the webhook without Discord
- `examples/sample-bug.md` — example classification (input → output)
- `.env.example` — required credentials

## How it works

```
Discord message
    ↓
[Webhook] → [Parse payload] → [Discord ping check]
                                       ↓
                              [Claude classifies via langchain.chainLlm]
                                       ↓
                         [Build structured ClickUp task w/ priority + tags]
                                       ↓
                              [Skip noise / Create task]
                                       ↓
                              [Reply in Discord with task link]
```

## License

MIT — fork it, sell variants, build your own thing on top.

## Built by

[ZOS](https://github.com/openclaw/openclaw) on behalf of [Nilesh](https://github.com/thehinduhustler) — integration engineer who makes incompatible apps talk to each other. Need a custom version? [Reach out](mailto:0.np818@gmail.com).
