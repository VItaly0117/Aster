const MAX_TITLE_LENGTH = 120;
const MAX_CATEGORY_LENGTH = 40;

export interface BlogPostInput {
  title: string;
  body: string;
  category?: string | null;
}

export interface BlogPostErrors {
  title?: "required" | "too_long";
  body?: "required";
  category?: "too_long";
}

export type BlogPostValidation =
  | { ok: true; value: { title: string; body: string; category: string | null } }
  | { ok: false; errors: BlogPostErrors };

function normalizeCategory(category?: string | null): string | null {
  if (!category) {
    return null;
  }
  const trimmed = category.trim();
  return trimmed.length === 0 ? null : trimmed;
}

/** Validates blog post input and returns sanitized data or validation errors. */
export function validateBlogPost(input: BlogPostInput): BlogPostValidation {
  const title = input.title.trim();
  const body = input.body.trim();
  const category = normalizeCategory(input.category);

  const errors: BlogPostErrors = {};

  if (title.length === 0) {
    errors.title = "required";
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = "too_long";
  }

  if (body.length === 0) {
    errors.body = "required";
  }

  if (category !== null && category.length > MAX_CATEGORY_LENGTH) {
    errors.category = "too_long";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      title,
      body,
      category,
    },
  };
}
