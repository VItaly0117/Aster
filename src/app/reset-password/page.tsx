export const metadata = { title: "Новий пароль", description: "Встановіть новий пароль облікового запису." };
import Link from "next/link";
import { ResetPasswordForm } from "./reset-password-form";

// Встановлення нового пароля за посиланням з /forgot-password — Епік 1.
// Дійсність токена перевіряє API (/api/password-reset/confirm) під час відправки форми.
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  const tokenValue = Array.isArray(token) ? token[0] : token;

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <h1 className="text-2xl font-semibold">Новий пароль</h1>
      {tokenValue ? (
        <ResetPasswordForm token={tokenValue} />
      ) : (
        <p className="mt-4 text-sm text-red-700">
          Посилання неповне: відсутній токен.{" "}
          <Link className="text-blue-600 underline" href="/forgot-password">
            Запросіть нове посилання
          </Link>
          .
        </p>
      )}
    </main>
  );
}
