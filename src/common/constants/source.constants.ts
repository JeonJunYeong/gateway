export const SOURCE = {
  SLACK: 'slack',
  TEAMS: 'teams',
  TELEGRAM: 'telegram',
  DISCORD: 'discord',
  EMAIL: 'email',
} as const;

export type Source = (typeof SOURCE)[keyof typeof SOURCE];
