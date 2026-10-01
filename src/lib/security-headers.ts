export interface SecurityHeaderOptions {
  isProduction: boolean;
  // Вмикає HTTPS-директиви (upgrade-insecure-requests, HSTS). За замовчуванням = isProduction.
  // Окремий прапорець потрібен, бо продакшн-збірку можуть відкривати локально по http
  // (демо на ноутбуці чи телефоні в локальній мережі) — примусовий HTTPS її зламав би.
  forceHttps?: boolean;
}

export interface HeaderEntry {
  key: string;
  value: string;
}

export function buildContentSecurityPolicy(options: SecurityHeaderOptions): string {
  // Базові директиви для мінімізації поверхні атак
  const directives: string[] = [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "img-src 'self' data: https:",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-src https://www.youtube.com https://www.youtube-nocookie.com"
  ];

  // Next.js dev server потребує eval для hot module replacement
  const scriptSrc = options.isProduction
    ? "'self' 'unsafe-inline'"
    : "'self' 'unsafe-inline' 'unsafe-eval'";
  directives.push(`script-src ${scriptSrc}`);

  // Примусове HTTPS лише на продакшні, щоб не ламати локальну розробку (localhost)
  if (options.forceHttps ?? options.isProduction) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

export function buildSecurityHeaders(options: SecurityHeaderOptions): HeaderEntry[] {
  const headers: HeaderEntry[] = [
    {
      key: "Content-Security-Policy",
      value: buildContentSecurityPolicy(options),
    },
    {
      key: "X-Content-Type-Options",
      // Запобігає вгадуванню типу контенту (MIME-sniffing), що захищає від XSS
      value: "nosniff",
    },
    {
      key: "X-Frame-Options",
      // Захист від clickjacking для старих браузерів, які ігнорують CSP frame-ancestors
      value: "DENY",
    },
    {
      key: "Referrer-Policy",
      // Приховує точний шлях (referrer) при переходах на інші домени
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "Permissions-Policy",
      // Блокуємо чутливі API пристрою за замовчуванням
      value: "camera=(), microphone=(), geolocation=()",
    }
  ];

  // HSTS кешує вимогу HTTPS на рівні браузера, застосовуємо лише для продакшну
  if (options.forceHttps ?? options.isProduction) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains",
    });
  }

  return headers;
}
