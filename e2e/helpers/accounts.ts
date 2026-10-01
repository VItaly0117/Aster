// Демо-акаунти з README / prisma/seed.ts і шляхи до збережених сесій (e2e/auth.setup.ts).
export const ADMIN = { email: "admin@prometheus-clone.local", password: "Admin123!" };
export const STUDENT = { email: "student@prometheus-clone.local", password: "Student123!" };

export const ADMIN_STATE = "e2e/.auth/admin.json";
export const STUDENT_STATE = "e2e/.auth/student.json";

/** Пароль для користувачів, яких сценарії створюють самі (e2e/helpers/db.ts). */
export const E2E_PASSWORD = "E2eStudent123!";
