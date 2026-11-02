import Link from "next/link";
export default function NotFound() {
  return <main className="mx-auto max-w-xl px-4 py-20 text-center"><p className="text-5xl font-bold text-brand-strong">404</p><h1 className="mt-4 text-2xl font-semibold">Page not found</h1><p className="my-4">Check the address or pick a course from the catalog.</p><Link className="inline-block rounded-control bg-brand-strong px-4 py-3 text-white" href="/catalog">Back to the catalog</Link></main>;
}
