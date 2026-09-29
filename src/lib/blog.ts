export interface BlogPostSummary {
  id: string;
  title: string;
  body: string;
  category: string | null;
}

export function searchBlogPosts(
  posts: BlogPostSummary[],
  query: string,
): BlogPostSummary[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (normalizedQuery.length === 0) {
    return posts;
  }

  return posts.filter((post) => {
    const titleMatches = post.title.toLowerCase().includes(normalizedQuery);
    const bodyMatches = post.body.toLowerCase().includes(normalizedQuery);
    const categoryMatches = (post.category ?? "")
      .toLowerCase()
      .includes(normalizedQuery);

    return titleMatches || bodyMatches || categoryMatches;
  });
}

export function makeExcerpt(body: string, maxLength: number): string {
  if (maxLength <= 0) {
    return "";
  }

  if (body.length <= maxLength) {
    return body;
  }

  const preview = body.slice(0, maxLength);
  const lastWhitespaceIndex = [...preview].findLastIndex((character) =>
    /\s/.test(character),
  );

  if (lastWhitespaceIndex === -1) {
    return `${preview}…`;
  }

  return `${preview.slice(0, lastWhitespaceIndex).trimEnd()}…`;
}
