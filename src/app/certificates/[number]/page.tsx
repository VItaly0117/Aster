import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidCertificateNumberFormat } from "@/lib/certificate-format";
import { prisma } from "@/lib/prisma";
import { SITE_NAME } from "@/lib/site-config";
import { Sparkles } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageShell } from "@/components/ui/page";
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
      <PageShell width="reading">
        <EmptyState title="Certificate verification">
          We could not verify the certificate. Please refresh the page later.
        </EmptyState>
      </PageShell>
    );
  }

  const { certificate } = result;
  const fullName = `${certificate.user.firstName} ${certificate.user.lastName}`;

  return (
    <PageShell width="reading" className="print:max-w-none print:p-0">
      {/* Друкуємо лише сам сертифікат: шапку й футер сайту ховаємо. */}
      <style>{"@media print { body > header, body > footer { display: none; } }"}</style>
      <section className="cert-flip relative overflow-hidden rounded-panel bg-surface p-3 shadow-float print:animate-none print:shadow-none [perspective:1400px]">
        <span aria-hidden="true" className="cert-shine print:hidden" />
        <div className="relative rounded-[24px] border-2 border-brand px-6 py-14 text-center sm:px-14">
          <span aria-hidden="true" className="seal-stamp absolute right-6 top-6 flex size-[84px] items-center justify-center rounded-full border-[3px] border-success text-center text-[11px] font-bold uppercase leading-tight tracking-wide text-success sm:right-10 sm:top-10">
            Verified
            <br />
            by Aster
          </span>
          <span aria-hidden="true" className="mx-auto flex size-12 items-center justify-center rounded-[14px] bg-brand-fill text-white">
            <Sparkles className="size-6" strokeWidth={1.75} />
          </span>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">{SITE_NAME}</p>
          <h1 className="mt-6 font-display text-5xl leading-[1.1] text-foreground">Certificate</h1>
          <p className="mx-auto mt-10 max-w-xl text-lg leading-relaxed text-muted-strong">
            This certificate confirms that
          </p>
          <p className="mt-3 font-display text-4xl text-brand">{fullName}</p>
          <p className="mx-auto mt-3 max-w-xl text-lg leading-relaxed text-muted-strong">
            has successfully completed the course
          </p>
          <p className="mx-auto mt-3 max-w-xl font-display text-2xl leading-[1.3] text-foreground">
            <strong className="font-normal">“{certificate.course.title}”</strong>
          </p>
          <dl className="mt-12 flex flex-wrap justify-center gap-x-14 gap-y-5 border-t border-line pt-8 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Certificate number</dt>
              <dd className="mt-1 font-mono text-foreground">{certificate.certificateNumber}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Date of issue</dt>
              <dd className="mt-1 text-foreground">{dateFormatter.format(certificate.issuedAt)}</dd>
            </div>
          </dl>
        </div>
      </section>
      <div className="mt-6 flex justify-center">
        <PrintButton />
      </div>
    </PageShell>
  );
}
