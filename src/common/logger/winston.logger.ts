import * as winston from 'winston';

const { combine, timestamp, printf, colorize, json } = winston.format;

const LEVEL_PAD = 5; // 'error'.length

function formatMeta(meta: Record<string, unknown>): string {
  return Object.entries(meta)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => {
      if (typeof v === 'object') {
        const pretty = JSON.stringify(v, null, 2);
        // 중첩 객체는 들여쓰기 유지
        return `  ${k}: ${pretty.replace(/\n/g, '\n  ')}`;
      }
      return `  ${k}: ${v}`;
    })
    .join('\n');
}

const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  printf(({ level, message, timestamp, context, ...meta }) => {
    const ctx = context ? ` [${context}]` : '';

    // message가 undefined이거나 'undefined' 문자열이면 생략
    const msg =
      message && message !== 'undefined' && message !== undefined
        ? ` ${message}`
        : '';

    const header = `[${timestamp}] ${level.padEnd(LEVEL_PAD)}${ctx}${msg}`;

    const metaLines = formatMeta(meta);

    return metaLines ? `${header}\n${metaLines}\n` : header;
  }),
);

const prodFormat = combine(timestamp(), json());

export const winstonConfig: winston.LoggerOptions = {
  level: process.env.LOG_LEVEL ?? 'info',
  format: process.env.NODE_ENV === 'production' ? prodFormat : devFormat,
  transports: [new winston.transports.Console()],
};
