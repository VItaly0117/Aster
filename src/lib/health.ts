export type HealthReport = {
  status: "ok" | "degraded";
  checks: { database: "up" | "down" };
};

const HTTP_OK = 200 as const;
const HTTP_UNAVAILABLE = 503 as const;

const REPORT_OK: HealthReport = {
  status: "ok",
  checks: { database: "up" },
};

const REPORT_DEGRADED: HealthReport = {
  status: "degraded",
  checks: { database: "down" },
};

/**
 * Builds a health report by pinging the database with a timeout.
 */
export async function buildHealthReport(
  pingDatabase: () => Promise<unknown>,
  timeoutMs = 2000,
): Promise<{ httpStatus: 200 | 503; body: HealthReport }> {
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(new Error("Timeout exceeded"));
      }, timeoutMs);
    });

    const pingPromise = (async () => pingDatabase())();

    await Promise.race([pingPromise, timeoutPromise]);

    return {
      httpStatus: HTTP_OK,
      body: REPORT_OK,
    };
  } catch {
    return {
      httpStatus: HTTP_UNAVAILABLE,
      body: REPORT_DEGRADED,
    };
  } finally {
    if (timeoutHandle !== undefined) {
      clearTimeout(timeoutHandle);
    }
  }
}
