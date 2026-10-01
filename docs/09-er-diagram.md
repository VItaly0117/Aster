# ER-діаграма бази даних

Джерело істини — [`prisma/schema.prisma`](../prisma/schema.prisma). Діаграма нижче написана в Mermaid
і рендериться на GitHub та в більшості Markdown-переглядачів. 18 таблиць, PostgreSQL.

```mermaid
erDiagram
    users ||--o{ enrollments : "записується"
    users ||--o{ test_attempts : "проходить"
    users ||--o{ certificates : "отримує"
    users ||--o{ reviews : "пише"
    users ||--o{ assignment_submissions : "здає"
    users ||--o{ lesson_completions : "завершує"

    categories ||--o{ courses : "групує"
    instructors ||--o{ courses : "викладає"

    courses ||--o{ modules : "містить"
    courses ||--o{ enrollments : "має записи"
    courses ||--o{ reviews : "має відгуки"
    courses ||--o{ certificates : "видає"

    modules ||--o{ lessons : "містить"
    modules ||--o| tests : "завершується тестом"

    lessons ||--o{ materials : "має матеріали"
    lessons ||--o{ assignments : "має завдання"
    lessons ||--o{ lesson_completions : "відмічається"

    tests ||--o{ questions : "складається з"
    tests ||--o{ test_attempts : "має спроби"
    questions ||--o{ answers : "має варіанти"

    assignments ||--o{ assignment_submissions : "отримує відповіді"

    users {
        string id PK
        string email UK
        string passwordHash
        string firstName
        string lastName
        string avatarUrl
        Role role "STUDENT | ADMIN"
        boolean isBlocked
        datetime createdAt
        string passwordResetToken UK "SHA-256 токена"
        datetime passwordResetExpiresAt
    }
    categories {
        string id PK
        string name
        string slug UK
    }
    instructors {
        string id PK
        string fullName
        string bio
        string photoUrl
    }
    courses {
        string id PK
        string title
        string shortDescription
        string fullDescription
        string imageUrl
        string instructorId FK
        string categoryId FK
        CourseLevel level
        int durationHours
        int price "0 = безкоштовний"
        boolean isPublished
        float ratingAvg
        int ratingCount
        int studentsCount
        string_array learningOutcomes
        boolean isDiscounted
        int discountPrice
        datetime createdAt
    }
    modules {
        string id PK
        string courseId FK
        string title
        int orderIndex
    }
    lessons {
        string id PK
        string moduleId FK
        string title
        int orderIndex
        LessonContentType contentType "VIDEO | TEXT | PRESENTATION"
        string content
    }
    materials {
        string id PK
        string lessonId FK
        string title
        string fileUrl
        string fileType
    }
    tests {
        string id PK
        string moduleId FK,UK
        string title
    }
    questions {
        string id PK
        string testId FK
        string text
        boolean allowMultiple
    }
    answers {
        string id PK
        string questionId FK
        string text
        boolean isCorrect
    }
    assignments {
        string id PK
        string lessonId FK
        string taskText
    }
    assignment_submissions {
        string id PK
        string assignmentId FK
        string userId FK
        string answerText
        SubmissionStatus status "SUBMITTED | REVIEWED"
        datetime submittedAt
    }
    enrollments {
        string id PK
        string userId FK
        string courseId FK
        datetime enrolledAt
        EnrollmentStatus status "ACTIVE | COMPLETED"
        PaymentStatus paymentStatus "NONE | DEMO_PAID"
    }
    lesson_completions {
        string id PK
        string userId FK
        string lessonId FK
        datetime completedAt
    }
    test_attempts {
        string id PK
        string userId FK
        string testId FK
        int correctCount
        int wrongCount
        float percent
        datetime passedAt
    }
    certificates {
        string id PK
        string userId FK
        string courseId FK
        string certificateNumber UK "PROM-YYYYMMDD-000042"
        datetime issuedAt
    }
    reviews {
        string id PK
        string userId FK
        string courseId FK
        int rating "1..10"
        string text
        datetime createdAt
    }
    blog_posts {
        string id PK
        string title
        string body
        string category
        boolean isPublished
        datetime publishedAt
        datetime createdAt
    }
```

`blog_posts` не пов'язана з іншими таблицями: блог — окремий опційний модуль.

## Обмеження цілісності, які варто назвати на захисті

| Обмеження | Де | Навіщо |
|---|---|---|
| `UNIQUE (userId, courseId)` | `enrollments` | Студент не може записатися на курс двічі; запис ідемпотентний |
| `UNIQUE (userId, lessonId)` | `lesson_completions` | Урок рахується пройденим один раз; повторний клік безпечний |
| `UNIQUE (moduleId)` | `tests` | Один тест на модуль |
| `UNIQUE (certificateNumber)` | `certificates` | Номер сертифіката глобально унікальний; при колізії видача повторюється з новим номером |
| `UNIQUE (email)` | `users` | Один акаунт на email (гонка двох реєстрацій ловиться кодом помилки P2002) |
| `ON DELETE CASCADE` | модулі, уроки, тести, питання, відповіді, записи, спроби | Видалення курсу не залишає «сиріт» |
| `passwordResetToken` зберігається як SHA-256 | `users` | Витік БД не дає готових посилань скидання пароля |

## Денормалізовані лічильники

`courses.ratingAvg`, `courses.ratingCount` і `courses.studentsCount` — кеш агрегатів, щоб каталог не
рахував відгуки й записи на кожен запит. Їх оновлюють у тій самій транзакції, що й сам запис
(зарахування на курс — `src/app/api/enroll/route.ts`; так само має робитися при новому відгуку), інакше цифри розійдуться з таблицями.
