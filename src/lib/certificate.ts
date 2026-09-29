const CERTIFICATE_PREFIX = "PROM";
const SEQUENCE_PAD_LENGTH = 6;

/**
 * Generates a unique formatted certificate number for a completed course.
 */
export function generateCertificateNumber(issuedAt: Date, sequence: number): string {
  if (!Number.isInteger(sequence) || sequence <= 0) {
    throw new Error("sequence must be a positive integer");
  }

  const year = issuedAt.getFullYear();
  const month = String(issuedAt.getMonth() + 1).padStart(2, "0");
  const day = String(issuedAt.getDate()).padStart(2, "0");
  
  const paddedSequence = String(sequence).padStart(SEQUENCE_PAD_LENGTH, "0");

  return `${CERTIFICATE_PREFIX}-${year}${month}${day}-${paddedSequence}`;
}
