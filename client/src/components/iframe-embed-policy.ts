const DEFAULT_IFRAME_REFERRER_POLICY = "no-referrer";
const YOUTUBE_IFRAME_REFERRER_POLICY = "strict-origin-when-cross-origin";

// YouTube's embedded player returns Error 153 unless the embed request
// includes a Referer. Only these hosts get a referrer; other iframes stay
// on the existing no-referrer policy.
const YOUTUBE_EMBED_HOSTS = ["youtube.com", "youtube-nocookie.com", "youtu.be"];

export function isYouTubeEmbedSrc(src: string | undefined): boolean {
  if (!src?.trim()) {
    return false;
  }

  try {
    const url = new URL(src.trim(), "https://local.invalid");
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return false;
    }

    const hostname = url.hostname.toLowerCase();
    return YOUTUBE_EMBED_HOSTS.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`),
    );
  } catch {
    return false;
  }
}

export function iframeReferrerPolicy(
  src: string | undefined,
): "no-referrer" | "strict-origin-when-cross-origin" {
  return isYouTubeEmbedSrc(src)
    ? YOUTUBE_IFRAME_REFERRER_POLICY
    : DEFAULT_IFRAME_REFERRER_POLICY;
}
