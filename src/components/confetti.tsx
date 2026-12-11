// Конфеті для діалогу успішного тесту: чистий CSS, без випадковості (однакова розмітка на сервері й клієнті).
const PIECES = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  delay: `${(i % 7) * 0.07}s`,
  duration: `${1.6 + (i % 5) * 0.25}s`,
  rotate: `${(i * 53) % 360}deg`,
  color: ["bg-brand-fill", "bg-success", "bg-warning", "bg-brand"][i % 4],
}));

export function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PIECES.map((piece, index) => (
        <span
          key={index}
          className={`confetti-piece absolute -top-3 block h-2.5 w-1.5 rounded-[1px] ${piece.color}`}
          style={{ left: piece.left, animationDelay: piece.delay, animationDuration: piece.duration, ["--rot" as string]: piece.rotate }}
        />
      ))}
    </div>
  );
}
