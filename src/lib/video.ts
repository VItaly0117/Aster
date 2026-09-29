const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
const NOCOOKIE_EMBED_BASE_URL = "https://www.youtube-nocookie.com/embed/";

/**
 * Converts a YouTube URL into a safe nocookie embed URL.
 */
export function getYouTubeEmbedUrl(url: string): string | null {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url.trim());
  } catch {
    return null;
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    return null;
  }

  let host = parsedUrl.hostname;
  if (host.startsWith("www.")) {
    host = host.slice(4);
  } else if (host.startsWith("m.")) {
    host = host.slice(2);
  }

  if (host !== "youtube.com" && host !== "youtu.be" && host !== "youtube-nocookie.com") {
    return null;
  }

  let videoId: string | null = null;
  const pathSegments = parsedUrl.pathname.split("/");

  if (host === "youtu.be") {
    videoId = pathSegments[1] ?? null;
  } else if (host === "youtube.com" && parsedUrl.pathname === "/watch") {
    videoId = parsedUrl.searchParams.get("v");
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const type = pathSegments[1];
    if (type === "embed" || type === "shorts" || type === "live") {
      videoId = pathSegments[2] ?? null;
    }
  }

  if (!videoId || !YOUTUBE_ID_REGEX.test(videoId)) {
    return null;
  }

  return `${NOCOOKIE_EMBED_BASE_URL}${videoId}`;
}
