import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

/**
 * Markdown artikel ensiklopedia jadi HTML aman untuk SSR di Worker.
 * `sanitize-html` memakai htmlparser2, bukan `window` (DOMPurify melempar
 * di edge dan membuat halaman 500).
 */
const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(["h1", "h2", "img"]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    a: ["href", "name", "target", "rel"],
    img: ["src", "alt", "title"],
  },
  allowedSchemes: ["http", "https", "mailto"],
};

export function markdownToSafeHtml(md: string): string {
  if (!md.trim()) return "";
  const html = marked.parse(md, { async: false });
  return sanitizeHtml(html, SANITIZE);
}
