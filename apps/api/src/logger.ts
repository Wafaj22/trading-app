import { pino, type Logger } from 'pino';

export type { Logger };

/** JSON logs; provider keys and device IDs in headers are redacted. */
export function createLogger(level: string): Logger {
  return pino({
    level,
    redact: {
      paths: ['req.headers.authorization', 'req.headers["x-device-id"]', '*.secret', '*.key'],
      remove: true,
    },
  });
}
