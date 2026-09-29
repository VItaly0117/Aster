/**
 * Seed-скрипт для локальної розробки (Епік 0 з docs/07-task-backlog.md).
 * Створює: категорії, викладача, один курс з модулем/уроком/тестом,
 * тестового адміністратора та тестового студента.
 *
 * Запуск: npm run db:seed
 */
import { PrismaClient, Role, CourseLevel, LessonContentType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // --- Категорії (ТЗ, розділ 4) ---
  const categoryNames = [
    "IT",
    "Програмування",
    "Штучний інтелект",
    "Data Science",
    "Бізнес",
    "Менеджмент",
    "Маркетинг",
    "Англійська мова",
    "Особистий розвиток",
    "Освіта",
    "Професійний розвиток",
  ];

  const categories = await Promise.all(
    categoryNames.map((name) =>
      prisma.category.upsert({
        where: { slug: slugify(name) },
        update: {},
        create: { name, slug: slugify(name) },
      })
    )
  );

  // --- Викладач ---
  const instructor = await prisma.instructor.upsert({
    where: { id: "demo-instructor" },
    update: {},
    create: {
      id: "demo-instructor",
      fullName: "Олена Ковальчук",
      bio: "Ментор курсу, 8 років досвіду в індустрії.",
    },
  });

  // --- Курс з модулем, уроком, тестом ---
  const course = await prisma.course.upsert({
    where: { id: "demo-course-python" },
    update: {},
    create: {
      id: "demo-course-python",
      title: "Python для початківців",
      shortDescription: "Перші кроки в програмуванні на Python.",
      fullDescription:
        "Курс охоплює основи синтаксису Python, змінні, умовні оператори, функції та перші практичні завдання.",
      instructorId: instructor.id,
      categoryId: categories.find((c) => c.slug === slugify("Програмування"))!.id,
      level: CourseLevel.BEGINNER,
      durationHours: 12,
      price: 0,
      isPublished: true,
      learningOutcomes: [
        "Розуміти базовий синтаксис Python",
        "Працювати зі змінними та умовними операторами",
        "Писати прості функції",
      ],
      modules: {
        create: [
          {
            title: "Модуль 1. Основи програмування",
            orderIndex: 0,
            lessons: {
              create: [
                {
                  title: "Урок 1. Вступ",
                  orderIndex: 0,
                  contentType: LessonContentType.TEXT,
                  content: "Ласкаво просимо до курсу Python для початківців!",
                },
                {
                  title: "Урок 2. Змінні",
                  orderIndex: 1,
                  contentType: LessonContentType.TEXT,
                  content: "Змінні в Python не потребують оголошення типу.",
                },
              ],
            },
            test: {
              create: {
                title: "Тест: Основи програмування",
                questions: {
                  create: [
                    {
                      text: "Як оголосити змінну x зі значенням 5 у Python?",
                      allowMultiple: false,
                      answers: {
                        create: [
                          { text: "x = 5", isCorrect: true },
                          { text: "int x = 5;", isCorrect: false },
                          { text: "var x = 5", isCorrect: false },
                        ],
                      },
                    },
                  ],
                },
              },
            },
          },
        ],
      },
    },
  });

  // --- Адміністратор ---
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  await prisma.user.upsert({
    where: { email: "admin@prometheus-clone.local" },
    update: {},
    create: {
      email: "admin@prometheus-clone.local",
      passwordHash: adminPassword,
      firstName: "Admin",
      lastName: "Demo",
      role: Role.ADMIN,
    },
  });

  // --- Тестовий студент ---
  const studentPassword = await bcrypt.hash("Student123!", 10);
  await prisma.user.upsert({
    where: { email: "student@prometheus-clone.local" },
    update: {},
    create: {
      email: "student@prometheus-clone.local",
      passwordHash: studentPassword,
      firstName: "Тест",
      lastName: "Студентов",
      role: Role.STUDENT,
    },
  });

  console.log("Seed завершено:");
  console.log("  admin:   admin@prometheus-clone.local / Admin123!");
  console.log("  student: student@prometheus-clone.local / Student123!");
  console.log(`  course:  ${course.title}`);
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9а-яіїєґ]+/gi, "-")
    .replace(/^-+|-+$/g, "");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
