export interface RateLimitOptions {
  limit: number;
  windowMs: number;
  maxKeys?: number;
}

export type RateLimitResult =
  | { allowed: true; remaining: number }
  | { allowed: false; retryAfterSeconds: number };

export interface RateLimiter {
  check(key: string, now?: number): RateLimitResult;
  reset(key: string): void;
  size(): number;
}

const DEFAULT_MAX_KEYS = 10_000;
const MAX_IP_LENGTH = 64;

export function createRateLimiter(options: RateLimitOptions): RateLimiter {
  const limit = options.limit;
  const windowMs = options.windowMs;
  const maxKeys = options.maxKeys ?? DEFAULT_MAX_KEYS;

  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error("Параметр 'limit' має бути додатним цілим числом.");
  }
  if (!Number.isFinite(windowMs) || windowMs <= 0) {
    throw new Error("Параметр 'windowMs' має бути додатним числом.");
  }
  if (!Number.isInteger(maxKeys) || maxKeys <= 0) {
    throw new Error("Параметр 'maxKeys' має бути додатним цілим числом.");
  }

  const store = new Map<string, number[]>();

  function cleanupStore(now: number): void {
    // Спочатку видаляємо ключі, найновіший запис яких вже вийшов за межі вікна,
    // щоб звільнити пам'ять від неактивних клієнтів.
    for (const [key, timestamps] of store.entries()) {
      if (timestamps.length === 0 || now - timestamps[timestamps.length - 1] >= windowMs) {
        store.delete(key);
      }
    }
    
    // Якщо ліміт ключів все ще перевищено, витісняємо найстаріший доданий ключ.
    // Ітератор Map повертає елементи в порядку їх додавання.
    if (store.size >= maxKeys) {
      for (const key of store.keys()) {
        store.delete(key);
        if (store.size < maxKeys) {
          break;
        }
      }
    }
  }

  return {
    check(key: string, now: number = Date.now()): RateLimitResult {
      if (!store.has(key) && store.size >= maxKeys) {
        cleanupStore(now);
      }

      const timestamps = store.get(key) ?? [];
      
      let validIndex = 0;
      while (validIndex < timestamps.length && now - timestamps[validIndex] >= windowMs) {
        validIndex++;
      }
      
      if (validIndex > 0) {
        timestamps.splice(0, validIndex);
      }

      if (timestamps.length < limit) {
        timestamps.push(now);
        store.set(key, timestamps);
        return { allowed: true, remaining: limit - timestamps.length };
      }

      // Відхилені запити не записуються до журналу,
      // щоб зловмисник не міг постійно продовжувати власне блокування.
      const oldestTimestamp = timestamps[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((oldestTimestamp + windowMs - now) / 1000));
      
      return { allowed: false, retryAfterSeconds };
    },
    reset(key: string): void {
      store.delete(key);
    },
    size(): number {
      return store.size;
    }
  };
}

export function getClientIp(headers: Headers): string {
  const xForwardedFor = headers.get("x-forwarded-for");
  if (xForwardedFor) {
    const parts = xForwardedFor.split(",");
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed) {
        return trimmed.substring(0, MAX_IP_LENGTH);
      }
    }
  }

  const xRealIp = headers.get("x-real-ip");
  if (xRealIp) {
    const trimmed = xRealIp.trim();
    if (trimmed) {
      return trimmed.substring(0, MAX_IP_LENGTH);
    }
  }

  return "unknown";
}
