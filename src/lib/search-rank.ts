export interface SearchableCourse {
  id: string;
  title: string;
  shortDescription: string;
  categoryName?: string | null;
}

const APOSTROPHES_REGEX = /['\u2019\u02BC\u2018`]/g;
const ZERO_WIDTH_REGEX = /[\u200B-\u200D\u2060\uFEFF]/g;
const MULTI_SPACE_REGEX = /\s+/g;
const NON_ALPHANUM_REGEX = /[^\p{L}\p{N}]+/u;

export function normalizeSearchText(text: string): string {
  // Нормалізуємо Unicode, щоб уникнути розбіжностей у складених символах
  return text
    .normalize("NFKC")
    .toLowerCase()
    // Видаляємо всі типи апострофів для уніфікації пошуку
    .replace(APOSTROPHES_REGEX, "")
    // Зводимо літеру ґ до г, щоб користувачі знаходили слова незалежно від розкладки чи орфографії
    .replace(/ґ/g, "г")
    // Видаляємо невидимі символи нульової ширини, які можуть перешкоджати збігам
    .replace(ZERO_WIDTH_REGEX, "")
    // Згортаємо множинні пробіли до одного і відсікаємо зайві по краях
    .replace(MULTI_SPACE_REGEX, " ")
    .trim();
}

export function rankCourses<T extends SearchableCourse>(query: string, courses: T[]): T[] {
  const normalizedQuery = normalizeSearchText(query);

  // За відсутності запиту повертаємо оригінальний порядок без зайвої обчислювальної роботи
  if (!normalizedQuery) {
    return [...courses];
  }

  const queryTokens = normalizedQuery.split(" ");
  const scoredCourses: Array<{ course: T; score: number }> = [];

  for (const course of courses) {
    const normTitle = normalizeSearchText(course.title);
    const normDesc = normalizeSearchText(course.shortDescription);
    const normCat = course.categoryName ? normalizeSearchText(course.categoryName) : "";

    // Розбиваємо на слова, орієнтуючись лише на літери та цифри
    const titleWords = normTitle.split(NON_ALPHANUM_REGEX).filter(Boolean);

    let totalScore = 0;
    let allTokensMatched = true;

    for (const token of queryTokens) {
      let tokenBestScore = 0;

      // Оцінюємо вагу токена; збіг на початку слова важить найбільше
      if (titleWords.some((word) => word.startsWith(token))) {
        tokenBestScore = Math.max(tokenBestScore, 30);
      }
      
      if (normTitle.includes(token)) {
        tokenBestScore = Math.max(tokenBestScore, 20);
      }
      
      if (normDesc.includes(token)) {
        tokenBestScore = Math.max(tokenBestScore, 8);
      }
      
      if (normCat.includes(token)) {
        tokenBestScore = Math.max(tokenBestScore, 5);
      }

      // Якщо токен не знайдено в жодному з полів, курс відкидається (І-логіка)
      if (tokenBestScore === 0) {
        allTokensMatched = false;
        break;
      }

      totalScore += tokenBestScore;
    }

    if (allTokensMatched) {
      // Додатково заохочуємо курси, де назва починається із запиту або точно збігається
      if (normTitle === normalizedQuery) {
        totalScore += 100;
      } else if (normTitle.startsWith(normalizedQuery)) {
        totalScore += 40;
      }

      scoredCourses.push({ course, score: totalScore });
    }
  }

  // Сортуємо спочатку за релевантністю, потім за українською абеткою, потім за ідентифікатором
  return scoredCourses
    .sort((a, b) => {
      if (a.score !== b.score) {
        return b.score - a.score;
      }
      const titleCompare = a.course.title.localeCompare(b.course.title, "uk");
      if (titleCompare !== 0) {
        return titleCompare;
      }
      return a.course.id.localeCompare(b.course.id);
    })
    .map((item) => item.course);
}
