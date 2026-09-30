import { searchBlogPosts, type BlogPostSummary } from "./blog";
import { slugify } from "./slug";

const FALLBACK_SLUG_TITLE = "stattia";
const SLUG_DELIMITER = "--";
const SLUG_PART_PATTERN = /^[a-zA-Z0-9_-]+$/;

export interface BlogSlugOptions {
  id: string;
  title: string;
}

/** Формує URL-ідентифікатор для публічного посилання на статтю блогу. */
export function blogSlug({ id, title }: BlogSlugOptions): string {
  const slugTitle = slugify(title) || FALLBACK_SLUG_TITLE;
  return `${slugTitle}${SLUG_DELIMITER}${id}`;
}

/** Витягує унікальний ідентифікатор публікації з наданого URL-слагу. */
export function blogIdFromSlug(slug: string): string | null {
  const delimiterIndex = slug.lastIndexOf(SLUG_DELIMITER);
  if (delimiterIndex === -1) {
    return null;
  }

  const prefix = slug.slice(0, delimiterIndex);
  const id = slug.slice(delimiterIndex + SLUG_DELIMITER.length);

  // Захищаємо від некоректних маршрутів та маніпуляцій шляхом через строгу валідацію
  if (!SLUG_PART_PATTERN.test(prefix) || !SLUG_PART_PATTERN.test(id)) {
    return null;
  }

  return id;
}

/** Фільтрує та повертає опубліковані статті згідно з пошуковим запитом і категорією. */
export function selectBlogPosts<
  T extends BlogPostSummary & { isPublished: boolean },
>(posts: T[], query: string, category: string): T[] {
  const matchingPosts = searchBlogPosts(posts, query);
  const matchingIds = new Set(matchingPosts.map((post) => post.id));
  const activeCategory = category.trim();
  const hasCategoryFilter = activeCategory.length > 0;

  // Зберігаємо первинні сутності та їхнє вихідне сортування для користувацького інтерфейсу
  return posts.filter((post) => {
    if (!post.isPublished) {
      return false;
    }

    if (hasCategoryFilter && post.category !== activeCategory) {
      return false;
    }

    return matchingIds.has(post.id);
  });
}
