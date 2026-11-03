export const metadata = { title: "Reset your password", description: "Regain access to your account." };
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { ForgotPasswordForm } from "./forgot-password-form";

// Відновлення пароля — Епік 1, спрощена навчальна форма з ТЗ: без реального листа,
// посилання для скидання показується на цій сторінці і пишеться в консоль сервера.
export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      description="Enter the email you registered with. In this demo version the password reset link appears right here instead of in an email."
      footer={
        <p>
          <Link className="font-semibold text-brand hover:text-brand-strong" href="/login">
            Back to log in
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
