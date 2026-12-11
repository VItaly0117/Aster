// Тонка смуга прогресу читання зверху: CSS scroll-driven animation. Без підтримки браузера не показується.
export function ScrollProgress() {
  return <div aria-hidden="true" className="scroll-progress" />;
}
