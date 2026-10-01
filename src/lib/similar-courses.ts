const SCORE_SAME_CATEGORY = 3;
const SCORE_SAME_INSTRUCTOR = 2;
const SCORE_SAME_LEVEL = 1;
const SCORE_SAME_PRICE_TYPE = 1;

const DEFAULT_LIMIT = 3;
const FREE_PRICE = 0;
const SORT_LOCALE = "uk";

export interface SimilarBase {
  id: string;
  categoryId: string | null;
  instructorId: string | null;
  level: string;
  price: number;
}

export interface SimilarCandidate extends SimilarBase {
  title: string;
  isPublished: boolean;
  studentsCount: number;
}

export function findSimilarCourses<T extends SimilarCandidate>(
  current: SimilarBase,
  candidates: T[],
  options?: { limit?: number; excludeIds?: string[] }
): T[] {
  const limit = options?.limit ?? DEFAULT_LIMIT;
  
  // Використовуємо Set для швидкого O(1) пошуку при фільтрації
  const excluded = new Set(options?.excludeIds ?? []);
  
  // Завжди виключаємо сам курс, щоб він не рекомендував себе
  excluded.add(current.id);

  const scored = candidates
    .filter((candidate) => candidate.isPublished && !excluded.has(candidate.id))
    .map((candidate) => ({
      candidate,
      score: calculateScore(current, candidate),
    }))
    // Залишаємо лише курси зі спільними рисами для релевантності
    .filter((item) => item.score > 0);

  scored.sort((a, b) => {
    if (a.score !== b.score) {
      return b.score - a.score;
    }
    
    if (a.candidate.studentsCount !== b.candidate.studentsCount) {
      return b.candidate.studentsCount - a.candidate.studentsCount;
    }
    
    const titleComparison = a.candidate.title.localeCompare(b.candidate.title, SORT_LOCALE);
    if (titleComparison !== 0) {
      return titleComparison;
    }
    
    // Гарантуємо стабільний порядок для тестів і пагінації у випадку повного збігу
    return a.candidate.id.localeCompare(b.candidate.id);
  });

  return scored.slice(0, limit).map((item) => item.candidate);
}

function calculateScore(current: SimilarBase, candidate: SimilarBase): number {
  let score = 0;

  if (current.categoryId !== null && current.categoryId === candidate.categoryId) {
    score += SCORE_SAME_CATEGORY;
  }

  if (current.instructorId !== null && current.instructorId === candidate.instructorId) {
    score += SCORE_SAME_INSTRUCTOR;
  }

  if (current.level === candidate.level) {
    score += SCORE_SAME_LEVEL;
  }

  const isCurrentFree = current.price === FREE_PRICE;
  const isCandidateFree = candidate.price === FREE_PRICE;
  const isCurrentPaid = current.price > FREE_PRICE;
  const isCandidatePaid = candidate.price > FREE_PRICE;

  if ((isCurrentFree && isCandidateFree) || (isCurrentPaid && isCandidatePaid)) {
    score += SCORE_SAME_PRICE_TYPE;
  }

  return score;
}
