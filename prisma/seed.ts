/**
 * Seed-скрипт для локальної розробки та демонстрації (Епік 0 з docs/07-task-backlog.md).
 *
 * Дані курсів/тестів/блогу лежать у prisma/seed-data.ts (перевіряються тестами), тут — лише
 * запис у БД. Скрипт ідемпотентний: повторний запуск нічого не дублює й не перезаписує вже
 * створені курси. Усе виконується ПОСЛІДОВНО, а не через Promise.all: так він працює і на
 * БД з єдиним з'єднанням (наприклад, `prisma dev`).
 *
 * Запуск: npm run db:seed
 */
import { CourseLevel, LessonContentType, PrismaClient, Role, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateCertificateNumber } from "../src/lib/certificate";
import { addRating } from "../src/lib/rating-aggregate";
import { resolveSeedCredentials } from "../src/lib/seed-credentials";
import { slugify } from "../src/lib/slug";
import {
  CATEGORY_NAMES,
  COURSE_IMAGES,
  INSTRUCTOR_PHOTOS,
  STUDENT_AVATAR,
  seedBlogPosts,
  seedCourses,
  seedInstructors,
  type SeedCourse,
} from "./seed-data";

const prisma = new PrismaClient();

// Паролі демо-акаунтів. Локально — з README; на віддаленій БД (Neon тощо) сид вимагає власний сильний пароль
// адміна в SEED_ADMIN_PASSWORD, інакше на публічному сайті з'явився б адмін з відомим паролем.
const resolvedCredentials = resolveSeedCredentials({
  DATABASE_URL: process.env.DATABASE_URL,
  SEED_ADMIN_PASSWORD: process.env.SEED_ADMIN_PASSWORD,
  SEED_STUDENT_PASSWORD: process.env.SEED_STUDENT_PASSWORD,
});
if (!resolvedCredentials.ok) {
  console.error(`Seed stopped: ${resolvedCredentials.message}`);
  process.exit(1);
}
const credentials = resolvedCredentials; // const після звуження типу: так ok:true видно й усередині функцій нижче
const ADMIN = { email: "admin@prometheus-clone.local", password: credentials.admin };
const STUDENT = { email: "student@prometheus-clone.local", password: credentials.student };

// Додаткові студенти для таблиці користувачів в адмінці й для відгуків. Останній заблокований.
const EXTRA_STUDENTS = [
  { email: "olena.koval@prometheus-clone.local", firstName: "Olena", lastName: "Koval", isBlocked: false },
  { email: "andrii.melnyk@prometheus-clone.local", firstName: "Andrii", lastName: "Melnyk", isBlocked: false },
  { email: "iryna.bondar@prometheus-clone.local", firstName: "Iryna", lastName: "Bondar", isBlocked: false },
  { email: "petro.ivanenko@prometheus-clone.local", firstName: "Petro", lastName: "Ivanenko", isBlocked: true },
];

// Оцінки (за шкалою 1–10) від трьох перших додаткових студентів для перших курсів каталогу.
const REVIEW_RATINGS: number[][] = [
  [9, 10, 9],
  [8, 9, 8],
  [10, 9, 10],
  [7, 8, 8],
  [9, 9, 10],
  [8, 8, 9],
  [7, 7, 8],
  [10, 10, 9],
];
const REVIEW_TEXTS = [
  "Explained very clearly, with plenty of practice.",
  "A great course. Afterwards I confidently started a real project.",
  "Well structured and to the point. The tests help to reinforce the material.",
];

// Імітація популярності для сортування «Популярні» (це кешований лічильник, реальні
// записи на курс він не відображає; після запису через застосунок збільшується на 1).
const DEMO_STUDENTS_COUNT = [420, 260, 380, 150, 90, 0, 210, 330, 75, 120, 60, 180];

const LEVELS: Record<SeedCourse["level"], CourseLevel> = {
  BEGINNER: CourseLevel.BEGINNER,
  INTERMEDIATE: CourseLevel.INTERMEDIATE,
  ADVANCED: CourseLevel.ADVANCED,
};
const CONTENT_TYPES: Record<string, LessonContentType> = {
  VIDEO: LessonContentType.VIDEO,
  TEXT: LessonContentType.TEXT,
  PRESENTATION: LessonContentType.PRESENTATION,
};

async function seedCategories(): Promise<Map<string, string>> {
  const ids = new Map<string, string>();
  for (const name of CATEGORY_NAMES) {
    const category = await prisma.category.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name) },
    });
    ids.set(name, category.id);
  }
  return ids;
}

async function seedInstructorRows() {
  for (const instructor of seedInstructors) {
    await prisma.instructor.upsert({ where: { id: instructor.id }, update: {}, create: instructor });
  }
}

function courseCreateInput(
  course: SeedCourse,
  categoryId: string,
  studentsCount: number,
): Prisma.CourseUncheckedCreateInput {
  return {
    id: course.id,
    title: course.title,
    shortDescription: course.shortDescription,
    fullDescription: course.fullDescription,
    instructorId: course.instructorId,
    categoryId,
    level: LEVELS[course.level],
    durationHours: course.durationHours,
    price: course.price,
    isPublished: course.isPublished,
    learningOutcomes: course.learningOutcomes,
    isDiscounted: course.discountPrice !== undefined,
    discountPrice: course.discountPrice ?? null,
    studentsCount,
    modules: {
      create: course.modules.map((module, moduleIndex) => ({
        title: module.title,
        orderIndex: moduleIndex,
        lessons: {
          create: module.lessons.map((lesson, lessonIndex) => ({
            title: lesson.title,
            orderIndex: lessonIndex,
            contentType: CONTENT_TYPES[lesson.contentType],
            content: lesson.content,
          })),
        },
        ...(module.test
          ? {
              test: {
                create: {
                  title: module.test.title,
                  questions: {
                    create: module.test.questions.map((question) => ({
                      text: question.text,
                      allowMultiple: question.allowMultiple,
                      answers: { create: question.answers },
                    })),
                  },
                },
              },
            }
          : {}),
      })),
    },
  };
}

async function seedCourseRows(categoryIds: Map<string, string>) {
  for (const [index, course] of seedCourses.entries()) {
    const categoryId = categoryIds.get(course.categoryName);
    if (!categoryId) {
      throw new Error(`Unknown category "${course.categoryName}" in course ${course.id}`);
    }
    // update: {} — вже створений курс (і його модулі/тести) повторний запуск не чіпає.
    await prisma.course.upsert({
      where: { id: course.id },
      update: {},
      create: courseCreateInput(course, categoryId, DEMO_STUDENTS_COUNT[index] ?? 0),
    });
  }
}

async function upsertUser(data: {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: Role;
  isBlocked?: boolean;
}) {
  return prisma.user.upsert({ where: { email: data.email }, update: {}, create: data });
}

async function seedUsers() {
  await upsertUser({
    email: ADMIN.email,
    passwordHash: await bcrypt.hash(ADMIN.password, 10),
    firstName: "Admin",
    lastName: "Demo",
    role: Role.ADMIN,
  });
  const studentHash = await bcrypt.hash(STUDENT.password, 10); // один хеш на всіх демо-студентів
  const student = await upsertUser({
    email: STUDENT.email,
    passwordHash: studentHash,
    firstName: "Test",
    lastName: "Student",
    role: Role.STUDENT,
  });
  const extras = [];
  for (const extra of EXTRA_STUDENTS) {
    extras.push(await upsertUser({ ...extra, passwordHash: studentHash, role: Role.STUDENT }));
  }
  return { student, extras };
}

/** Відгуки + узгоджений середній рейтинг курсу (через addRating, а не «намальоване» число). */
async function seedReviews(reviewers: { id: string }[]) {
  const published = seedCourses.filter((course) => course.isPublished);
  for (const [courseIndex, ratings] of REVIEW_RATINGS.entries()) {
    const course = published[courseIndex];
    if (!course) continue;
    for (const [reviewerIndex, rating] of ratings.entries()) {
      const reviewer = reviewers[reviewerIndex];
      const already = await prisma.review.findFirst({ where: { userId: reviewer.id, courseId: course.id } });
      if (already) continue;
      await prisma.review.create({
        data: { userId: reviewer.id, courseId: course.id, rating, text: REVIEW_TEXTS[reviewerIndex] },
      });
      const current = await prisma.course.findUniqueOrThrow({
        where: { id: course.id },
        select: { ratingAvg: true, ratingCount: true },
      });
      await prisma.course.update({
        where: { id: course.id },
        data: addRating(current.ratingAvg, current.ratingCount, rating),
      });
    }
  }
}

/** Демо-студент: один завершений курс із сертифікатом і один курс, пройдений наполовину. */
async function seedStudentProgress(studentId: string) {
  const completed = await prisma.course.findUniqueOrThrow({
    where: { id: "demo-course-python" },
    include: { modules: { include: { lessons: true, test: true } } },
  });
  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: studentId, courseId: completed.id } },
    update: {},
    create: { userId: studentId, courseId: completed.id, status: "COMPLETED" },
  });
  for (const lesson of completed.modules.flatMap((module) => module.lessons)) {
    await prisma.lessonCompletion.upsert({
      where: { userId_lessonId: { userId: studentId, lessonId: lesson.id } },
      update: {},
      create: { userId: studentId, lessonId: lesson.id },
    });
  }
  for (const test of completed.modules.flatMap((module) => (module.test ? [module.test] : []))) {
    if (!(await prisma.testAttempt.findFirst({ where: { userId: studentId, testId: test.id } }))) {
      await prisma.testAttempt.create({
        data: { userId: studentId, testId: test.id, correctCount: 1, wrongCount: 0, percent: 100 },
      });
    }
  }
  if (!(await prisma.certificate.findFirst({ where: { userId: studentId, courseId: completed.id } }))) {
    const sequence = (await prisma.certificate.count()) + 1;
    await prisma.certificate.create({
      data: {
        userId: studentId,
        courseId: completed.id,
        certificateNumber: generateCertificateNumber(new Date(), sequence),
      },
    });
  }

  const inProgress = await prisma.course.findUniqueOrThrow({
    where: { id: "course-ai-intro" },
    include: { modules: { orderBy: { orderIndex: "asc" }, include: { lessons: { orderBy: { orderIndex: "asc" } } } } },
  });
  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: studentId, courseId: inProgress.id } },
    update: {},
    create: { userId: studentId, courseId: inProgress.id },
  });
  for (const lesson of inProgress.modules[0]?.lessons ?? []) {
    await prisma.lessonCompletion.upsert({
      where: { userId_lessonId: { userId: studentId, lessonId: lesson.id } },
      update: {},
      create: { userId: studentId, lessonId: lesson.id },
    });
  }
}

async function seedBlog() {
  for (const post of seedBlogPosts) {
    if (await prisma.blogPost.findFirst({ where: { title: post.title } })) continue;
    await prisma.blogPost.create({
      data: { ...post, publishedAt: post.isPublished ? new Date() : null },
    });
  }
}

/**
 * Фото курсів, викладачів і демо-студента. Лише там, де зображення ще не задано: повторний запуск на вже
 * засіяній базі (прод) додає фото, але не перетирає те, що адміністратор змінив вручну.
 */
async function seedImages(studentId: string) {
  for (const [id, imageUrl] of Object.entries(COURSE_IMAGES)) {
    await prisma.course.updateMany({ where: { id, imageUrl: null }, data: { imageUrl } });
  }
  for (const [id, photoUrl] of Object.entries(INSTRUCTOR_PHOTOS)) {
    await prisma.instructor.updateMany({ where: { id, photoUrl: null }, data: { photoUrl } });
  }
  await prisma.user.updateMany({ where: { id: studentId, avatarUrl: null }, data: { avatarUrl: STUDENT_AVATAR } });
}

async function main() {
  console.log("Seeding database...");
  const categoryIds = await seedCategories();
  await seedInstructorRows();
  await seedCourseRows(categoryIds);
  const { student, extras } = await seedUsers();
  await seedReviews(extras.slice(0, 3));
  await seedStudentProgress(student.id);
  await seedBlog();
  await seedImages(student.id);

  const courses = await prisma.course.count();
  const users = await prisma.user.count();
  const reviews = await prisma.review.count();
  const posts = await prisma.blogPost.count();
  console.log("Seed finished:");
  console.log(`  courses: ${courses}, users: ${users}, reviews: ${reviews}, blog posts: ${posts}`);
  // Свій пароль адміна у вивід не друкуємо: лог може потрапити в історію терміналу чи CI.
  console.log(`  admin:   ${ADMIN.email} / ${credentials.adminIsDefault ? ADMIN.password : "(password from SEED_ADMIN_PASSWORD)"}`);
  console.log(`  student: ${STUDENT.email} / ${STUDENT.password === "Student123!" ? STUDENT.password : "(password from SEED_STUDENT_PASSWORD)"}`);
  console.log(`           course "Python for Beginners" completed + certificate, course "Introduction to Artificial Intelligence" half done`);
  console.log(`  blocked demo user: petro.ivanenko@prometheus-clone.local`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
