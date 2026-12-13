import { Marked } from "marked";
import DOMPurify from "dompurify";

const parser = new Marked({
  gfm: true,
  breaks: true,
});

export function renderMarkdown(source: string): string {
  if (!source?.trim()) return "";
  const html = parser.parse(source, { async: false }) as string;
  return DOMPurify.sanitize(html);
}
