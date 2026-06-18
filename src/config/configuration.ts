export default () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '3000', 10),

  slack: {
    botToken: process.env.SLACK_BOT_TOKEN ?? '',
    incomingWebhookUrl: process.env.SLACK_INCOMING_WEBHOOK_URL ?? '',
  },

  teams: {
    appId: process.env.TEAMS_APP_ID ?? '',
    appSecret: process.env.TEAMS_APP_SECRET ?? '',
  },

  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN ?? '',
  },

  discord: {
    botToken: process.env.DISCORD_BOT_TOKEN ?? '',
    publicKey: process.env.DISCORD_PUBLIC_KEY ?? '',
  },

  email: {
    webhookSecret: process.env.EMAIL_WEBHOOK_SECRET ?? '',
  },
});
