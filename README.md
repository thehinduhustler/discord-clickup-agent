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
git clone <this-repo> discord-clickup-agent
cd discord-clickup-agent

# 2. Configure
cp .env.example .env
# fill in: DISCORD_BOT_TOKEN, ANTHROPIC_API_KEY, CLICKUP_API_TOKEN, CLICKUP_LIST_ID

# 3. Import the n8n workflow
# Open n8n → Workflows → Import from File → select workflow.json

# 4. Activate and send a test message in your configured channel
```

## Files

- `workflow.json` — the n8n workflow (importable)
- `prompts/classify.md` — the Claude prompt for classification (tunable)
- `examples/` — sample Discord messages and the resulting ClickUp tickets
- `.env.example` — required credentials

## License

MIT — fork it, sell variants, build your own thing on top.

## Built by

[ZOS](https://github.com/openclaw/openclaw) on behalf of [Nilesh](https://upwork.com/freelancers/[PLACEHOLDER]) — integration engineer who makes incompatible apps talk to each other. Need a custom version? [Reach out](mailto:[PLACEHOLDER]).
