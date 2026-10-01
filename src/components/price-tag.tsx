import { effectivePrice } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

/** Ціна курсу; зі знижкою — стара ціна закреслена (ТЗ, розділ 3: «курси зі знижкою»). */
export function PriceTag({ price, discountPrice }: { price: number; discountPrice?: number | null }) {
  const actual = effectivePrice({ price, discountPrice });
  if (actual === price) {
    return <>{formatPrice(price)}</>;
  }
  return (
    <>
      <s className="mr-2 font-normal text-slate-500">{formatPrice(price)}</s>
      <span className="text-red-700">{formatPrice(actual)}</span>
    </>
  );
}
