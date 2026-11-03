import Link from "next/link";
import { StatusPage } from "@/components/status-page";
import { buttonClassName } from "@/lib/ui-variants";

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="Page not found"
      actions={
        <Link className={buttonClassName({ size: "lg" })} href="/catalog">
          Back to the catalog
        </Link>
      }
    >
      Check the address or pick a course from the catalog.
    </StatusPage>
  );
}
