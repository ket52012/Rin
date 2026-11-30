import { describe, expect, it } from "bun:test";
import { iframeReferrerPolicy, isYouTubeEmbedSrc } from "../iframe-embed-policy";

describe("iframeReferrerPolicy", () => {
  it("sends a strict origin referrer for YouTube embed hosts", () => {
    const sources = [
      "https://www.youtube.com/embed/iovJrybCacI?si=d2N9fXlMS9tQzhwn",
      "https://youtube.com/embed/iovJrybCacI",
      "https://m.youtube.com/embed/iovJrybCacI",
      "https://www.youtube-nocookie.com/embed/iovJrybCacI",
      "https://youtube-nocookie.com/embed/iovJrybCacI",
      "https://youtu.be/iovJrybCacI",
      "//www.youtube.com/embed/iovJrybCacI",
      "  https://www.youtube.com/embed/iovJrybCacI  ",
    ];

    for (const src of sources) {
      expect(isYouTubeEmbedSrc(src)).toBe(true);
      expect(iframeReferrerPolicy(src)).toBe("strict-origin-when-cross-origin");
    }
  });

  it("keeps no-referrer for other iframes and lookalike hosts", () => {
    const sources = [
      undefined,
      "",
      "   ",
      "https://example.com/embed",
      "https://player.vimeo.com/video/1",
      "https://notyoutube.com/embed/abc",
      "https://youtube.com.evil.example/embed/abc",
      "https://www.youtube.com.evil.example/embed/abc",
      "/relative/embed",
      "javascript:alert(1)",
    ];

    for (const src of sources) {
      expect(isYouTubeEmbedSrc(src)).toBe(false);
      expect(iframeReferrerPolicy(src)).toBe("no-referrer");
    }
  });
});
