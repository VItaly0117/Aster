import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidCertificateNumberFormat } from "@/lib/certificate-format";
import { prisma } from "@/lib/prisma";
import { SITE_NAME } from "@/lib/site-config";
import { PrintButton } from "./print-button";

// Публічна сторінка перевірки сертифіката — Епік 11 (docs/07-task-backlog.md).
// Доступна без входу: за номером будь-хто (напр. роботодавець) може перевірити сертифікат.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Certificate verification" };

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "long" });

type CertificateView = {
  certificateNumber: string;
  issuedAt: Date;
  user: { firstName: string; lastName: string };
  course: { title: string };
};

type LoadResult = { type: "ok"; certificate: CertificateView } | { type: "not_found" } | { type: "error" };

async function loadCertificate(certificateNumber: string): Promise<LoadResult> {
  try {
    const certificate = await prisma.certificate.findUnique({
      where: { certificateNumber },
      select: {
        certificateNumber: true,
        issuedAt: true,
        user: { select: { firstName: true, lastName: true } },
        course: { select: { title: true } },
      },
    });
    return certificate ? { type: "ok", certificate } : { type: "not_found" };
  } catch (error) {
    console.error("[certificate] Failed to load the certificate:", error);
    return { type: "error" };
  }
}

export default async function CertificatePage({ params }: PageProps<"/certificates/[number]">) {
  const { number: certificateNumber } = await params;
  // Невалідний формат — 404 без запиту до БД (валідний номер не містить символів, які
  // потребують URL-декодування).
  if (!isValidCertificateNumberFormat(certificateNumber)) {
    notFound();
  }

  const result = await loadCertificate(certificateNumber);
  if (result.type === "not_found") {
    notFound();
  }
  if (result.type === "error") {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Certificate verification</h1>
        <p className="mt-2 text-sm text-muted">
          We could not verify the certificate. Please refresh the page later.
        </p>
      </main>
    );
  }

  const { certificate } = result;
  const fullName = `${certificate.user.firstName} ${certificate.user.lastName}`;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 print:max-w-none print:p-0">
      {/* Друкуємо лише сам сертифікат: шапку сайту ховаємо. */}
      <style>{"@media print { body > header { display: none; } }"}</style>
      <section className="rounded-control border-4 border-double border-neutral-400 px-8 py-12 text-center print:border-neutral-800">
        <p className="text-sm uppercase tracking-widest text-muted">{SITE_NAME}</p>
        <h1 className="mt-4 text-3xl font-semibold">Certificate</h1>
        <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed">
          This certificate confirms that <strong>{fullName}</strong> has successfully completed the course{" "}
          <strong>“{certificate.course.title}”</strong>
        </p>
        <dl className="mt-10 flex flex-wrap justify-center gap-x-12 gap-y-4 text-sm">
          <div>
            <dt className="text-muted">Certificate number</dt>
            <dd className="mt-1 font-mono">{certificate.certificateNumber}</dd>
          </div>
          <div>
            <dt className="text-muted">Date of issue</dt>
            <dd className="mt-1">{dateFormatter.format(certificate.issuedAt)}</dd>
          </div>
        </dl>
      </section>
      <div className="mt-6 flex justify-center">
        <PrintButton />
      </div>
    </main>
  );
}
