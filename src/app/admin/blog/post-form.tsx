import { savePost } from "./actions";
import { ADMIN_BUTTON } from "@/lib/admin-styles";
import { FIELD_CONTROL_CLASS, FIELD_LABEL_CLASS } from "@/lib/field-styles";
export function PostForm({ post }: { post?: { id: string; title: string; body: string; category: string | null } }) {
  return (
    <form action={savePost} className="grid gap-5">
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <label className="grid gap-1.5">
        <span className={FIELD_LABEL_CLASS}>Title</span>
        <input className={FIELD_CONTROL_CLASS} name="title" required maxLength={120} defaultValue={post?.title} />
      </label>
      <label className="grid gap-1.5">
        <span className={FIELD_LABEL_CLASS}>Category label</span>
        <input className={FIELD_CONTROL_CLASS} name="category" maxLength={40} defaultValue={post?.category ?? ""} />
      </label>
      <label className="grid gap-1.5">
        <span className={FIELD_LABEL_CLASS}>Article text</span>
        <textarea className={FIELD_CONTROL_CLASS} name="body" required rows={14} defaultValue={post?.body} />
      </label>
      <button className={`${ADMIN_BUTTON} justify-self-start`} type="submit">Save</button>
    </form>
  );
}
