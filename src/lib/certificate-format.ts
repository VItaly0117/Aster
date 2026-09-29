const CERTIFICATE_NUMBER_PATTERN = /^PROM-\d{8}-\d{6,}$/;

export function isValidCertificateNumberFormat(value: string): boolean {
  return CERTIFICATE_NUMBER_PATTERN.test(value);
}
