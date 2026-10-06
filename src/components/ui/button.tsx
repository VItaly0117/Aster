import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { buttonClassName, cx, type ButtonSize, type ButtonVariant } from "@/lib/ui-variants";

// Кнопка й посилання-кнопка. Вигляд задають токени (globals.css, @theme) через src/lib/ui-variants.ts,
// тож зміна дизайну — це зміна токенів, а не правка кожної кнопки.

type VisualProps = { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean };

export function Button({
  variant,
  size,
  fullWidth,
  className,
  type = "button", // за замовчуванням не submit: випадково відправити форму неможливо
  ...props
}: VisualProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cx(buttonClassName({ variant, size, fullWidth }), className)} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  ...props
}: VisualProps & ComponentProps<typeof Link>) {
  return <Link className={cx(buttonClassName({ variant, size, fullWidth }), className)} {...props} />;
}
