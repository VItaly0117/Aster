export const metadata = { title: "Відновлення пароля", description: "Відновіть доступ до облікового запису." };
import Link from "next/link";
import { ForgotPasswordForm } from "./forgot-password-form";

// Відновлення пароля — Епік 1, спрощена навчальна форма з ТЗ: без реального листа,
// посилання для скидання показується на цій сторінці і пишеться в консоль сервера.
export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <h1 className="text-2xl font-semibold">Відновлення пароля</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Вкажіть email, з яким ви реєструвалися. У навчальній версії посилання для скидання
        пароля з&apos;явиться просто тут, а не в листі.
      </p>
      <ForgotPasswordForm />
      <p className="mt-6 text-sm">
        <Link className="text-blue-600 underline" href="/login">
          Повернутися до входу
        </Link>
      </p>
    </main>
  );
}
