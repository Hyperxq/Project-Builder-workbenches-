type Fields = Record<string, string | number | boolean | null>;

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 } as const;
type Level = keyof typeof LEVELS;

function write(level: Level, event: string, fields: Fields = {}) {
  const threshold = process.env.LOG_LEVEL;
  if (threshold === 'silent') return;
  if (LEVELS[level] < LEVELS[(threshold as Level) ?? 'info']) return;
  console.log(JSON.stringify({ level, event, ...fields, time: new Date().toISOString() }));
}

// Callers pass identifiers and counts only. Never names, emails, phone numbers
// or any client detail.
export const logger = {
  debug: (event: string, fields?: Fields) => write('debug', event, fields),
  info: (event: string, fields?: Fields) => write('info', event, fields),
  warn: (event: string, fields?: Fields) => write('warn', event, fields),
  error: (event: string, fields?: Fields) => write('error', event, fields),
};
