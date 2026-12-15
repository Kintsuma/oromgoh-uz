// Hodisalar jurnali (TZ 4.1.1.4): JSON qatorlar stdout'ga, LOG_DIR berilsa faylga ham.
import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

type Level = 'info' | 'warn' | 'error';
let dirReady: Promise<unknown> | null = null;

function write(level: Level, event: string, data: Record<string, unknown> = {}) {
  const line = JSON.stringify({ t: new Date().toISOString(), level, event, ...data });
  (level === 'error' ? console.error : console.log)(line);
  const dir = process.env.LOG_DIR;
  if (dir) {
    dirReady ??= mkdir(dir, { recursive: true });
    dirReady.then(() => appendFile(path.join(dir, 'app.log'), line + '\n')).catch(() => undefined);
  }
}
export const log = {
  info: (e: string, d?: Record<string, unknown>) => write('info', e, d),
  warn: (e: string, d?: Record<string, unknown>) => write('warn', e, d),
  error: (e: string, d?: Record<string, unknown>) => write('error', e, d)
};
