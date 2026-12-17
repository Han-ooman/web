import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { markdownToSafeHtml } from "./markdown-html.ts";

describe("markdownToSafeHtml", () => {
  it("menulis paragraf dan tebal tanpa DOM", () => {
    const html = markdownToSafeHtml("Halo **dunia**");
    assert.match(html, /<p>Halo <strong>dunia<\/strong><\/p>/);
  });

  it("membuang script dan handler", () => {
    const html = markdownToSafeHtml(
      '<script>alert(1)</script>teks\n\n<img src="x" onerror="alert(1)">',
    );
    assert.equal(/<script/i.test(html), false);
    assert.equal(/\sonerror=/i.test(html), false);
    assert.match(html, /teks/);
  });
});
