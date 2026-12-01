import { CourseArt, type ArtKind } from "@/components/art/course-art";

// Місце під зображення: поки справжніх фото немає (ліцензію на фото з макета не підтверджено), показуємо
// власну SVG-обкладинку за темою. Декоративна: поруч завжди є текст (назва курсу тощо).
export function ImagePlaceholder({ seed = "default", category, kind }: { seed?: string; category?: string; kind?: ArtKind }) {
  return (
    <div aria-hidden="true" className="size-full overflow-hidden">
      <CourseArt category={category} kind={kind} seed={seed} />
    </div>
  );
}
