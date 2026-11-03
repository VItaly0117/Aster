"use client";

import { buttonClassName } from "@/lib/ui-variants";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={`${buttonClassName({ size: "lg" })} print:hidden`}>
      Print
    </button>
  );
}
