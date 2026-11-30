import "../../test/setup";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "bun:test";
import { Markdown } from "../markdown";

const IFRAME_SANDBOX = "allow-scripts allow-same-origin allow-popups allow-forms";

const article = `
<div class="video-container">
<iframe width="560" height="315" src="https://www.youtube.com/embed/iovJrybCacI?si=d2N9fXlMS9tQzhwn" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>

<iframe src="https://example.com/embed" title="Other embed"></iframe>

A [source link](https://example.com/post) and an image:

![diagram](https://example.com/photo.png)

| Tool | Cost |
| --- | --- |
| edgetunnel | free |

\`\`\`ts
const ready = true;
\`\`\`
`;

afterEach(() => {
  cleanup();
});

describe("Markdown iframes", () => {
  it("gives YouTube a referrer and leaves other embeds and markdown alone", () => {
    const { container, getByRole } = render(<Markdown content={article} />);
    const frames = Array.from(container.querySelectorAll("iframe"));
    const youtube = frames.find((frame) => frame.src.includes("youtube.com/embed/iovJrybCacI"));
    const other = frames.find((frame) => frame.src.includes("example.com/embed"));

    expect(youtube).toBeTruthy();
    expect(youtube?.getAttribute("referrerpolicy")).toBe("strict-origin-when-cross-origin");
    expect(youtube?.getAttribute("sandbox")).toBe(IFRAME_SANDBOX);
    expect(youtube?.getAttribute("allow")).toContain("encrypted-media");
    expect(youtube?.hasAttribute("allowfullscreen")).toBe(true);
    expect(youtube?.getAttribute("title")).toBe("YouTube video player");
    expect(youtube?.getAttribute("loading")).toBe("lazy");

    expect(other).toBeTruthy();
    expect(other?.getAttribute("referrerpolicy")).toBe("no-referrer");
    expect(other?.getAttribute("sandbox")).toBe(IFRAME_SANDBOX);
    expect(other?.getAttribute("title")).toBe("Other embed");

    expect(getByRole("link", { name: "source link" }).getAttribute("href")).toBe(
      "https://example.com/post",
    );
    expect(getByRole("img", { name: "diagram" }).getAttribute("src")).toBe(
      "https://example.com/photo.png",
    );
    expect(getByRole("cell", { name: "edgetunnel" }).textContent).toBe("edgetunnel");
    expect(container.textContent).toContain("const ready = true;");
  });
});
