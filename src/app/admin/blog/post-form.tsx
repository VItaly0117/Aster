import { savePost } from "./actions";
export function PostForm({ post }: { post?: { id: string; title: string; body: string; category: string | null } }) {
  return <form action={savePost} className="mt-6 grid gap-4">
    <input type="hidden" name="id" value={post?.id ?? ""} />
    <label className="grid gap-1">Заголовок<input className="rounded-control border p-2" name="title" required maxLength={120} defaultValue={post?.title} /></label>
    <label className="grid gap-1">Категорія-мітка<input className="rounded-control border p-2" name="category" maxLength={40} defaultValue={post?.category ?? ""} /></label>
    <label className="grid gap-1">Текст статті<textarea className="rounded-control border p-2" name="body" required rows={14} defaultValue={post?.body} /></label>
    <button className="justify-self-start rounded-control bg-brand-strong px-4 py-2 text-white">Зберегти</button>
  </form>;
}
