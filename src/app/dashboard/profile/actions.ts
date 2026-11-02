"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { unstable_update } from "@/auth";
import { requireUser } from "@/lib/auth-guards";
import { validateInput } from "@/lib/auth-validation";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema, profileSchema, type ProfileFormState } from "@/lib/profile";
import { limiters } from "@/lib/rate-limiters";

// Server Actions профілю (Епік 2). Доступ перевіряємо тут, а не лише в proxy:
// Server Action — це POST на сторінку, і matcher proxy не гарантує його захист.

const BCRYPT_COST = 10; // як у prisma/seed.ts і /api/register
const SERVER_ERROR: ProfileFormState = {
  status: "error",
  message: "We could not save your changes. Please try again later.",
};

export async function updateProfile(
  _previous: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const user = await requireUser();
  const rateLimit = limiters.updateProfile.check(user.id);
  if (!rateLimit.allowed) {
    return { status: "error", message: `Too many attempts. Try again in ${rateLimit.retryAfterSeconds} s.` };
  }
  const validation = validateInput(profileSchema, {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    avatarUrl: formData.get("avatarUrl") ?? "",
  });
  if (!validation.success) {
    return { status: "error", fieldErrors: validation.fieldErrors };
  }

  try {
    await prisma.user.update({ where: { id: user.id }, data: validation.data });
  } catch (error) {
    console.error("[profile] updateProfile:", error);
    return SERVER_ERROR;
  }
  try {
    // Ім'я в шапці береться з JWT-сесії — оновлюємо токен, інакше старе ім'я видно до перевходу.
    await unstable_update({
      user: { firstName: validation.data.firstName, lastName: validation.data.lastName },
    });
  } catch (error) {
    // Дані в БД уже збережено; застаріле ім'я в шапці — не привід показувати помилку.
    console.error("[profile] unstable_update:", error);
  }
  revalidatePath("/", "layout");
  return { status: "success", message: "Details saved." };
}

export async function changePassword(
  _previous: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const user = await requireUser();
  const rateLimit = limiters.changePassword.check(user.id);
  if (!rateLimit.allowed) {
    return { status: "error", message: `Too many attempts. Try again in ${rateLimit.retryAfterSeconds} s.` };
  }
  const validation = validateInput(changePasswordSchema, {
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!validation.success) {
    return { status: "error", fieldErrors: validation.fieldErrors };
  }

  try {
    const stored = await prisma.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });
    if (!stored || !(await bcrypt.compare(validation.data.currentPassword, stored.passwordHash))) {
      return { status: "error", fieldErrors: { currentPassword: "The current password is incorrect" } };
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await bcrypt.hash(validation.data.newPassword, BCRYPT_COST),
        // Незавершене скидання пароля втрачає сенс після зміни пароля — анулюємо токен.
        passwordResetToken: null,
        passwordResetExpiresAt: null,
      },
    });
  } catch (error) {
    console.error("[profile] changePassword:", error);
    return SERVER_ERROR;
  }
  return { status: "success", message: "Password changed." };
}
