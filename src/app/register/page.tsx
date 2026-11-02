export const metadata = { title: "Sign Up", description: "Create an account to start learning." };
import Link from "next/link";
import { RegisterForm } from "./register-form";

// Реєстрація — Епік 1 (docs/07-task-backlog.md). Нові акаунти завжди з роллю STUDENT.
export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <h1 className="text-2xl font-semibold">Sign Up</h1>
      <RegisterForm />
      <p className="mt-6 text-sm">
        Already have an account?{" "}
        <Link className="text-brand underline" href="/login">
          Log In
        </Link>
      </p>
    </main>
  );
}
