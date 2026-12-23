import TurndownService from "turndown";

const turndown = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
}).remove(["title", "style", "script"]);

export function htmlToMarkdown(html: string): {
  title: string;
  markdown: string;
} {
  const markdown = turndown
    .turndown(html)
    // Turndown deja tres espacios tras la viñeta
    .replace(/^(\s*)- {2,}/gm, "$1- ")
    .trim();
  const title = markdown.match(/^# (.+)$/m)?.[1];
  if (!title) throw new Error("La página no tiene un <h1>");
  return { title, markdown };
}
