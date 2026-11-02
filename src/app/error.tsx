"use client";
import Link from "next/link";
import { StatusPage } from "@/components/status-page";
import { buttonClassName } from "@/lib/ui-variants";

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <StatusPage
      title="We could not load this page"
      actions={
        <>
          <button type="button" className={buttonClassName({ size: "lg" })} onClick={retry}>
            Try again
          </button>
          <Link className={buttonClassName({ size: "lg", variant: "secondary" })} href="/">
            Go to home page
          </Link>
        </>
      }
    >
      Please try again. If the error keeps happening, come back later.
    </StatusPage>
  );
}
