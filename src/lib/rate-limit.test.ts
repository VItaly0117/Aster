import { describe, expect, it } from "vitest";
import { createRateLimiter, getClientIp } from "./rate-limit";

describe("createRateLimiter", () => {
  it("дозволяє запити до ліміту і рахує залишок", () => {
    const limiter = createRateLimiter({ limit: 3, windowMs: 1000 });
    expect(limiter.check("a", 0)).toEqual({ allowed: true, remaining: 2 });
    expect(limiter.check("a", 10)).toEqual({ allowed: true, remaining: 1 });
    expect(limiter.check("a", 20)).toEqual({ allowed: true, remaining: 0 });
  });

  it("блокує запит понад ліміт і повертає retryAfterSeconds (округлення вгору)", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 10_000 });
    limiter.check("a", 0);
    limiter.check("a", 1000);
    // найстаріший запит (t=0) перестане враховуватись на t=10000
    expect(limiter.check("a", 2500)).toEqual({ allowed: false, retryAfterSeconds: 8 });
  });

  it("заблокований запит не продовжує блокування (не записується в журнал)", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000 });
    limiter.check("a", 0);
    expect(limiter.check("a", 500).allowed).toBe(false);
    expect(limiter.check("a", 900).allowed).toBe(false);
    // t=1000: запит з t=0 вийшов з вікна, відмови вікно не займали
    expect(limiter.check("a", 1000).allowed).toBe(true);
  });

  it("вікно ковзне: старі запити випадають по одному", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
    limiter.check("a", 0);
    limiter.check("a", 600);
    expect(limiter.check("a", 900).allowed).toBe(false);
    // t=1000: запит з t=0 вийшов, з t=600 ще в вікні → вміщається один
    expect(limiter.check("a", 1000)).toEqual({ allowed: true, remaining: 0 });
    expect(limiter.check("a", 1001).allowed).toBe(false);
  });

  it("ключі незалежні", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000 });
    expect(limiter.check("a", 0).allowed).toBe(true);
    expect(limiter.check("b", 0).allowed).toBe(true);
    expect(limiter.check("a", 1).allowed).toBe(false);
  });

  it("reset очищає лічильник ключа, не зачіпаючи інші", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000 });
    limiter.check("a", 0);
    limiter.check("b", 0);
    limiter.reset("a");
    expect(limiter.check("a", 1).allowed).toBe(true);
    expect(limiter.check("b", 1).allowed).toBe(false);
  });

  it("reset неіснуючого ключа не падає", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000 });
    expect(() => limiter.reset("nope")).not.toThrow();
  });

  it("не росте без меж: при перевищенні maxKeys прибирає записи з простроченим вікном", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000, maxKeys: 3 });
    limiter.check("a", 0);
    limiter.check("b", 0);
    limiter.check("c", 0);
    // всі три прострочені на t=5000; новий ключ має отримати місце
    expect(limiter.check("d", 5000)).toEqual({ allowed: true, remaining: 0 });
    expect(limiter.size()).toBeLessThanOrEqual(3);
  });

  it("при переповненні живими ключами найстаріший ключ витісняється, новий все одно обслуговується", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 10_000, maxKeys: 2 });
    limiter.check("a", 0);
    limiter.check("b", 1);
    expect(limiter.check("c", 2)).toEqual({ allowed: true, remaining: 0 });
    expect(limiter.size()).toBeLessThanOrEqual(2);
  });

  it("кидає помилку для некоректних параметрів", () => {
    expect(() => createRateLimiter({ limit: 0, windowMs: 1000 })).toThrow();
    expect(() => createRateLimiter({ limit: 1.5, windowMs: 1000 })).toThrow();
    expect(() => createRateLimiter({ limit: 1, windowMs: 0 })).toThrow();
    expect(() => createRateLimiter({ limit: 1, windowMs: 1000, maxKeys: 0 })).toThrow();
  });

  it("без явного now використовує поточний час", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 });
    expect(limiter.check("a").allowed).toBe(true);
    expect(limiter.check("a").allowed).toBe(false);
  });
});

describe("getClientIp", () => {
  it("бере першу адресу з x-forwarded-for", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1, 10.0.0.2" });
    expect(getClientIp(headers)).toBe("203.0.113.7");
  });

  it("обрізає пробіли", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "  198.51.100.4  ,10.0.0.1" }))).toBe("198.51.100.4");
  });

  it("падає назад на x-real-ip, якщо x-forwarded-for порожній або відсутній", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "192.0.2.9" }))).toBe("192.0.2.9");
    expect(getClientIp(new Headers({ "x-forwarded-for": "  ", "x-real-ip": "192.0.2.9" }))).toBe("192.0.2.9");
  });

  it("повертає 'unknown', якщо адреси немає", () => {
    expect(getClientIp(new Headers())).toBe("unknown");
  });

  it("обмежує довжину, щоб підроблений заголовок не роздував ключі", () => {
    const ip = getClientIp(new Headers({ "x-forwarded-for": "a".repeat(500) }));
    expect(ip.length).toBeLessThanOrEqual(64);
  });
});
