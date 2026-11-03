export const metadata = { title: "Sign Up", description: "Create an account to start learning." };
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { RegisterForm } from "./register-form";

// Реєстрація — Епік 1 (docs/07-task-backlog.md). Нові акаунти завжди з роллю STUDENT.
export default function RegisterPage() {
  return (
    <AuthShell
      title="Sign Up"
      description="Create a free account to enroll in courses and earn certificates."
      footer={
        <p>
          Already have an account?{" "}
          <Link className="font-semibold text-brand hover:text-brand-strong" href="/login">
            Log In
          </Link>
        </p>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
