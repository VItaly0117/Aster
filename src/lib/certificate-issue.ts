import type { Prisma } from "@prisma/client";
import { generateCertificateNumber } from "./certificate";

// Видача сертифіката при завершенні курсу (Епік 11).
// Чисті функції рішень (що робити, чи повторювати) + обгортка над транзакцією Prisma.

export const MAX_CERTIFICATE_ISSUE_ATTEMPTS = 5;

export type CertificateIssueDecision =
  | { type: "existing"; certificateNumber: string }
  | { type: "create"; certificateNumber: string };

/**
 * Decide whether to create a certificate. Ідемпотентність: якщо в користувача вже є
 * сертифікат за цей курс (унікального індексу (userId, courseId) у схемі немає — перевіряємо
 * кодом), новий не створюємо. Інакше номер = generateCertificateNumber(now, count + 1 + attempt):
 * кожна повторна спроба після колізії номера бере наступний sequence.
 */
export function decideCertificateIssue(input: {
  existingCertificateNumber: string | null;
  certificateCount: number;
  attempt: number;
  now: Date;
}): CertificateIssueDecision {
  if (input.existingCertificateNumber !== null) {
    return { type: "existing", certificateNumber: input.existingCertificateNumber };
  }
  const sequence = input.certificateCount + 1 + input.attempt;
  return { type: "create", certificateNumber: generateCertificateNumber(input.now, sequence) };
}

/** Prisma P2002 — порушення унікального індексу (тут: certificateNumber). */
export function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

/**
 * Повторюємо лише колізію унікального індексу і лише доки не вичерпано спроби.
 * У Postgres помилка всередині транзакції її перериває, тому повторюється вся транзакція.
 */
export function shouldRetryCertificateIssue(error: unknown, attempt: number): boolean {
  return isUniqueConstraintError(error) && attempt + 1 < MAX_CERTIFICATE_ISSUE_ATTEMPTS;
}

/** Issue a certificate for (userId, courseId) inside the caller's transaction, if missing. */
export async function issueCertificateIfMissing(
  tx: Prisma.TransactionClient,
  params: { userId: string; courseId: string; attempt: number; now: Date },
): Promise<string> {
  const [existing, certificateCount] = await Promise.all([
    tx.certificate.findFirst({
      where: { userId: params.userId, courseId: params.courseId },
      select: { certificateNumber: true },
    }),
    tx.certificate.count(),
  ]);
  const decision = decideCertificateIssue({
    existingCertificateNumber: existing?.certificateNumber ?? null,
    certificateCount,
    attempt: params.attempt,
    now: params.now,
  });
  if (decision.type === "create") {
    await tx.certificate.create({
      data: {
        userId: params.userId,
        courseId: params.courseId,
        certificateNumber: decision.certificateNumber,
        issuedAt: params.now,
      },
    });
  }
  return decision.certificateNumber;
}
