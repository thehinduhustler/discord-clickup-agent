// Optional Discord → n8n bridge
//
// If you don't want to use Discord's slash-command interaction URL,
// this tiny Node script listens to your bot's message events and forwards
// each message as a POST to your n8n webhook.
//
// Usage:
//   1. npm install discord.js node-fetch dotenv
//   2. cp ../.env.example .env
//   3. Set DISCORD_BOT_TOKEN, N8N_WEBHOOK_URL, DISCORD_CHANNEL_ID in .env
//   4. node bridge.js

import 'dotenv/config';
import { Client, GatewayIntentBits } from 'discord.js';

const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;
const ALLOWED_CHANNEL_IDS = (process.env.DISCORD_CHANNEL_ID || '').split(',').filter(Boolean);

if (!process.env.DISCORD_BOT_TOKEN) throw new Error('DISCORD_BOT_TOKEN required');
if (!N8N_WEBHOOK_URL) throw new Error('N8N_WEBHOOK_URL required');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.on('ready', () => {
  console.log(`Bridge connected as ${client.user.tag}`);
  if (ALLOWED_CHANNEL_IDS.length) {
    console.log(`Listening only on channels: ${ALLOWED_CHANNEL_IDS.join(', ')}`);
  } else {
    console.log('Listening on ALL channels the bot can see');
  }
});

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return; // skip other bots, including ourselves
  if (ALLOWED_CHANNEL_IDS.length && !ALLOWED_CHANNEL_IDS.includes(msg.channelId)) return;
  if (!msg.content || msg.content.length < 5) return; // skip empty/tiny messages

  try {
    const res = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: msg.id,
        content: msg.content,
        channel_id: msg.channelId,
        guild_id: msg.guildId,
        author: {
          id: msg.author.id,
          username: msg.author.username,
        },
        timestamp: msg.createdTimestamp,
      }),
    });
    console.log(`Forwarded msg ${msg.id} → n8n (${res.status})`);
  } catch (err) {
    console.error('Bridge forward failed:', err);
  }
});

client.login(process.env.DISCORD_BOT_TOKEN);
