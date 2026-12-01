import { ImageIcon } from "lucide-react";

// Заглушка на місці фото. Реальні зображення дизайнери передадуть пізніше (ліцензію на фото з макета не підтверджено,
// тому в репозиторії їх немає). Декоративна: поруч завжди є текст (назва курсу тощо).
const TONES = {
  soft: "bg-brand-soft",
  muted: "bg-surface-muted",
  white: "bg-white",
} as const;

export function ImagePlaceholder({
  label = "Image coming soon",
  tone = "soft",
}: {
  label?: string;
  tone?: keyof typeof TONES;
}) {
  return (
    <div aria-hidden="true" className={`flex size-full flex-col items-center justify-center gap-2 text-brand ${TONES[tone]}`}>
      <ImageIcon className="size-8 opacity-60" strokeWidth={1.5} />
      <span className="text-xs font-semibold text-brand-strong">{label}</span>
    </div>
  );
}
