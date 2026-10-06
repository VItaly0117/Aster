"use client";
import Link from "next/link";
export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <main className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="text-2xl font-semibold">Не вдалося завантажити сторінку</h1><p className="my-4">Спробуйте ще раз. Якщо помилка повториться, поверніться пізніше.</p><button className="rounded-control bg-brand-strong px-4 py-3 text-white" onClick={retry}>Спробувати ще раз</button><Link className="ml-4 underline" href="/">На головну</Link></main>;
}
