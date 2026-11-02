export const metadata = { title: "Reset your password", description: "Regain access to your account." };
import Link from "next/link";
import { ForgotPasswordForm } from "./forgot-password-form";

// Відновлення пароля — Епік 1, спрощена навчальна форма з ТЗ: без реального листа,
// посилання для скидання показується на цій сторінці і пишеться в консоль сервера.
export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <h1 className="text-2xl font-semibold">Reset your password</h1>
      <p className="mt-2 text-sm text-muted">
        Enter the email you registered with. In this demo version the password reset link appears right here instead of in an email.
      </p>
      <ForgotPasswordForm />
      <p className="mt-6 text-sm">
        <Link className="text-brand underline" href="/login">
          Back to log in
        </Link>
      </p>
    </main>
  );
}
