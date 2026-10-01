-- CreateIndex
CREATE INDEX "assignment_submissions_assignmentId_userId_idx" ON "assignment_submissions"("assignmentId", "userId");

-- CreateIndex
CREATE INDEX "blog_posts_isPublished_publishedAt_idx" ON "blog_posts"("isPublished", "publishedAt");

-- CreateIndex
CREATE INDEX "certificates_userId_idx" ON "certificates"("userId");

-- CreateIndex
CREATE INDEX "courses_categoryId_idx" ON "courses"("categoryId");

-- CreateIndex
CREATE INDEX "courses_instructorId_idx" ON "courses"("instructorId");

-- CreateIndex
CREATE INDEX "courses_isPublished_idx" ON "courses"("isPublished");

-- CreateIndex
CREATE INDEX "enrollments_courseId_idx" ON "enrollments"("courseId");

-- CreateIndex
CREATE INDEX "lesson_completions_lessonId_idx" ON "lesson_completions"("lessonId");

-- CreateIndex
CREATE INDEX "lessons_moduleId_orderIndex_idx" ON "lessons"("moduleId", "orderIndex");

-- CreateIndex
CREATE INDEX "modules_courseId_orderIndex_idx" ON "modules"("courseId", "orderIndex");

-- CreateIndex
CREATE INDEX "reviews_courseId_userId_idx" ON "reviews"("courseId", "userId");

-- CreateIndex
CREATE INDEX "test_attempts_userId_testId_idx" ON "test_attempts"("userId", "testId");
