"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Award, X } from "lucide-react";
import { Confetti } from "@/components/confetti";
import { buttonClassName } from "@/lib/ui-variants";

// Вручення сертифіката після останнього уроку: кабінет відкривається з ?certificate=<номер>,
// сертифікат перевертається в 3D, по ньому проходить відблиск, ставиться печатка, сиплеться конфеті.
export function CertificateCeremony({
  certificateNumber,
  studentName,
  courseTitle,
  issuedOn,
}: {
  certificateNumber: string;
  studentName: string;
  courseTitle: string;
  issuedOn: string;
}) {
  const router = useRouter();
  const [closing, setClosing] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  function finish() {
    // Прибираємо параметр, щоб церемонія не повторилась після оновлення сторінки.
    router.replace("/dashboard", { scroll: false });
  }

  function close() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    else setClosing(true);
  }

  useEffect(() => {
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
    // close стабільна за змістом (читає лише matchMedia і setState), тож підписуємось один раз.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ceremony-title"
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) finish();
      }}
      className={`${closing ? "fade-out" : "fade-in"} fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-night/80 p-4 backdrop-blur-sm`}
    >
      <Confetti />
      <div className={`${closing ? "pop-out" : ""} relative flex w-full max-w-[560px] flex-col items-center gap-6 [perspective:1400px]`}>
        <p id="ceremony-title" className="rise-in text-center font-display text-3xl text-white sm:text-4xl">
          You did it! Here is your certificate.
        </p>

        <div className="cert-flip relative w-full overflow-hidden rounded-[20px] bg-surface p-2.5 shadow-float">
          <div className="relative rounded-[14px] border-2 border-brand px-6 py-9 text-center sm:px-10">
            <span aria-hidden="true" className="cert-shine" />
            <div className="flex items-center justify-between">
              <span className="font-display text-2xl leading-none text-brand">aster</span>
              <Award aria-hidden="true" className="size-7 text-brand" />
            </div>
            <p className="mt-6 text-[10px] uppercase tracking-[0.2em] text-muted">Certificate of completion</p>
            <p className="mt-3 font-display text-3xl leading-tight text-foreground sm:text-4xl">{studentName}</p>
            <p className="mx-auto mt-3 max-w-sm text-sm text-muted-strong">has successfully completed</p>
            <p className="mx-auto mt-1 max-w-sm font-display text-lg leading-snug text-brand">“{courseTitle}”</p>
            <div className="mt-7 flex items-end justify-between gap-3 text-left">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted">Number</p>
                <p className="font-mono text-xs text-foreground">{certificateNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wide text-muted">Issued</p>
                <p className="text-xs text-foreground">{issuedOn}</p>
              </div>
            </div>
            <span aria-hidden="true" className="seal-stamp absolute bottom-16 right-6 flex size-[74px] items-center justify-center rounded-full border-[3px] border-success text-[10px] font-bold uppercase leading-tight tracking-wide text-success">
              Verified
              <br />
              by Aster
            </span>
          </div>
        </div>

        <div className="rise-in flex flex-wrap justify-center gap-3 [animation-delay:1.1s]">
          <Link href={`/certificates/${encodeURIComponent(certificateNumber)}`} className={buttonClassName({ size: "lg" })}>
            Open certificate
          </Link>
          <button ref={closeRef} type="button" onClick={close} className={buttonClassName({ variant: "secondary", size: "lg" })}>
            Back to dashboard
          </button>
        </div>

        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute -right-1 -top-10 rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white sm:-right-10 sm:-top-2"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
    </div>
  );
}
