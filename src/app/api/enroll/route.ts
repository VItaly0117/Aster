import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { canEnroll, type EnrollmentFailureReason } from "@/lib/enrollment";
import { limiters, tooManyRequestsResponse } from "@/lib/rate-limiters";

const ERROR_UNAUTHORIZED = "Unauthorized";
const ERROR_INVALID_JSON = "Invalid JSON";
const ERROR_INVALID_DATA = "Invalid data";
const ERROR_COURSE_NOT_FOUND = "Course not found";
const ERROR_SERVER = "The service is temporarily unavailable. Please try again later.";

const enrollSchema = z.object({
  courseId: z.string().trim().min(1),
  demoPayment: z.boolean().optional(),
}).strict();

/**
 * Maps an enrollment denial reason to the appropriate HTTP response.
 */
function createDenialResponse(reason: EnrollmentFailureReason) {
  switch (reason) {
    case "not_published":
      return NextResponse.json({ error: "The course is not published", reason }, { status: 404 });
    case "blocked":
      return NextResponse.json({ error: "This user is blocked", reason }, { status: 409 });
    case "payment_required":
      return NextResponse.json({ error: "Payment required", reason }, { status: 402 });
    default:
      return NextResponse.json({ error: ERROR_INVALID_DATA, reason }, { status: 400 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  const userId = user?.id;
  if (!user || !userId) {
    return NextResponse.json({ error: ERROR_UNAUTHORIZED }, { status: 401 });
  }
  const rateLimit = limiters.enroll.check(userId);
  if (!rateLimit.allowed) {
    return tooManyRequestsResponse(rateLimit.retryAfterSeconds);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: ERROR_INVALID_JSON }, { status: 400 });
  }

  const parsed = enrollSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: ERROR_INVALID_DATA }, { status: 400 });
  }

  const { courseId, demoPayment = false } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Серіалізуємо повторні запити та зміну кешованого лічильника.
      await tx.$queryRaw`SELECT id FROM courses WHERE id = ${courseId} FOR UPDATE`;
      const [dbUser, course, existingEnrollment] = await Promise.all([
        tx.user.findUnique({ where: { id: userId }, select: { isBlocked: true } }),
        tx.course.findUnique({ where: { id: courseId }, select: { id: true, isPublished: true, price: true } }),
        tx.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } } }),
      ]);

      if (!dbUser) {
        return { type: "UNAUTHORIZED" as const };
      }

      if (dbUser.isBlocked) return { type: "DENIED" as const, reason: "blocked" as const };

      if (!course) {
        return { type: "NOT_FOUND" as const };
      }

      const decision = canEnroll({
        isPublished: course.isPublished,
        price: course.price,
        alreadyEnrolled: existingEnrollment !== null,
        isBlocked: dbUser.isBlocked,
        demoPayment,
      });

      if (!decision.ok) {
        if (decision.reason === "already_enrolled") {
          return { type: "ALREADY_ENROLLED" as const, enrollment: existingEnrollment! };
        }
        return { type: "DENIED" as const, reason: decision.reason };
      }

      const newEnrollment = await tx.enrollment.create({
        data: {
          userId,
          courseId,
          status: "ACTIVE",
          paymentStatus: course.price > 0 && demoPayment ? "DEMO_PAID" : "NONE",
        },
      });

      await tx.course.update({
        where: { id: courseId },
        data: { studentsCount: { increment: 1 } },
      });

      return { type: "CREATED" as const, enrollment: newEnrollment };
    });

    if (result.type === "UNAUTHORIZED") {
      return NextResponse.json({ error: ERROR_UNAUTHORIZED }, { status: 401 });
    }

    if (result.type === "NOT_FOUND") {
      return NextResponse.json({ error: ERROR_COURSE_NOT_FOUND }, { status: 404 });
    }

    if (result.type === "ALREADY_ENROLLED") {
      return NextResponse.json({ enrollment: result.enrollment }, { status: 200 });
    }

    if (result.type === "DENIED") {
      return createDenialResponse(result.reason);
    }

    return NextResponse.json({ enrollment: result.enrollment }, { status: 201 });
  } catch (error) {
    // Handle concurrent duplicate enrollment seamlessly
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      try {
        const existing = await prisma.enrollment.findUnique({
          where: { userId_courseId: { userId, courseId } },
        });
        if (existing) {
          return NextResponse.json({ enrollment: existing }, { status: 200 });
        }
      } catch {
        // Fall through to 503 response if secondary read fails
      }
    }

    return NextResponse.json({ error: ERROR_SERVER }, { status: 503 });
  }
}
