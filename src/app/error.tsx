"use client";
import Link from "next/link";
export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <main className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="text-2xl font-semibold">We could not load this page</h1><p className="my-4">Please try again. If the error keeps happening, come back later.</p><button className="rounded-control bg-brand-strong px-4 py-3 text-white" onClick={retry}>Try again</button><Link className="ml-4 underline" href="/">Go to home page</Link></main>;
}
