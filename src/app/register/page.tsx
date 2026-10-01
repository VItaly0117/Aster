export const metadata = { title: "Реєстрація", description: "Створіть обліковий запис для навчання." };
import Link from "next/link";
import { RegisterForm } from "./register-form";

// Реєстрація — Епік 1 (docs/07-task-backlog.md). Нові акаунти завжди з роллю STUDENT.
export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <h1 className="text-2xl font-semibold">Реєстрація</h1>
      <RegisterForm />
      <p className="mt-6 text-sm">
        Уже маєте акаунт?{" "}
        <Link className="text-blue-600 underline" href="/login">
          Увійти
        </Link>
      </p>
    </main>
  );
}
