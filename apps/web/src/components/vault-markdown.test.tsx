import { expect, mock, test } from "bun:test";
import type { ComponentProps, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

interface MockLinkProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly href: string;
}

type MockImageProps = ComponentProps<"img"> & {
  readonly unoptimized?: boolean;
};

const renderNextImage = mock((_properties: MockImageProps) => null);
const externalImageUrl = "https://example.com/dithered.webp";
const videoPosterPattern = /<video\b[^>]*\bposter="(?<poster>[^"]+)"/gu;
const videoSourcePattern = /<video\b[^>]*\bsrc="(?<source>[^"]+)"/gu;

mock.module("next/image", () => ({
  default: renderNextImage,
}));

mock.module("next/link", () => ({
  default: ({ children, className, href }: MockLinkProps) => (
    <a className={className} href={href}>
      {children}
    </a>
  ),
}));

const { VaultMarkdown } = await import("./vault-markdown.tsx");

test("distinguishes external links and resolves internal Markdown and wiki links", () => {
  const html = renderToStaticMarkup(
    <VaultMarkdown
      note={{
        body: "[About](/about), [[Verdn]], and [Obsidian](https://obsidian.md).",
        links: [
          {
            label: "Verdn",
            resolvedPath: "Work/Verdn",
            target: "Verdn",
            type: "link",
          },
        ],
        resolveImage: () => null,
      }}
    />,
  );

  expect(html).toContain('href="/about"><span>About</span>');
  expect(html).toContain('href="/work/verdn"><span>Verdn</span>');
  expect(html).toContain(
    'href="https://obsidian.md" rel="noopener" target="_blank"><span>Obsidian</span>',
  );
});

test("renders external Markdown images directly with parsed dimensions", () => {
  renderNextImage.mockClear();

  renderToStaticMarkup(
    <VaultMarkdown
      note={{
        body: `![640](${externalImageUrl})`,
        resolveImage: () => null,
      }}
    />,
  );

  expect(renderNextImage).toHaveBeenCalledTimes(1);
  expect(renderNextImage.mock.calls[0]?.[0]).toMatchObject({
    alt: "",
    sizes: "(max-width: 640px) 100vw, 640px",
    src: externalImageUrl,
    unoptimized: true,
    width: 640,
  });
});

test("resolves inline MP4 and M4V embeds with their hosted thumbnail images", () => {
  const html = renderToStaticMarkup(
    <VaultMarkdown
      note={{
        body: `![[cloudflare-gameboy-demo.mp4]]

![[video/Nara walk.m4v|Nara]]`,
        resolveImage: () => null,
      }}
    />,
  );

  expect(Array.from(html.matchAll(videoSourcePattern), ({ groups }) => groups?.source)).toEqual([
    "https://assets.rorz.io/videos/cloudflare-gameboy-demo.mp4",
    "https://assets.rorz.io/videos/Nara%20walk.m4v",
  ]);
  expect(Array.from(html.matchAll(videoPosterPattern), ({ groups }) => groups?.poster)).toEqual([
    "https://assets.rorz.io/videos/cloudflare-gameboy-demo.thumbnail.png",
    "https://assets.rorz.io/videos/Nara%20walk.thumbnail.png",
  ]);
});

test("puts the signup before footnotes and preserves the return link for each citation", () => {
  const html = renderToStaticMarkup(
    <VaultMarkdown
      beforeFootnotes={<form aria-label="Subscribe" />}
      note={{
        body: "Cited here[^source] and again[^source].\n\n[^source]: The source.",
        resolveImage: () => null,
      }}
    />,
  );

  const signup = html.indexOf('<form aria-label="Subscribe"');
  expect(signup).toBeGreaterThan(html.indexOf("again"));
  expect(html.indexOf("data-footnotes")).toBeGreaterThan(signup);
  expect(html).toContain('href="#user-content-fn-source"');
  expect(html).toContain('id="user-content-fn-source"');
  expect(html).toContain('aria-describedby="footnote-label"');
  expect(html).toContain('id="footnote-label"');

  for (const suffix of [
    "",
    "-2",
  ]) {
    const reference = `user-content-fnref-source${suffix}`;
    expect(html).toContain(`id="${reference}"`);
    expect(html).toContain(`href="#${reference}"`);
    expect(html).toContain(`aria-label="Back to reference 1${suffix}"`);
  }
});

test("keeps the signup after the prose when no footnotes are cited", () => {
  const html = renderToStaticMarkup(
    <VaultMarkdown
      beforeFootnotes={<form aria-label="Subscribe" />}
      note={{
        body: "Closing paragraph.\n\n[^unused]: An unused definition.",
        resolveImage: () => null,
      }}
    />,
  );

  expect(html).toContain('<p>Closing paragraph.</p></div><form aria-label="Subscribe"></form>');
  expect(html).not.toContain("data-footnotes");
});
