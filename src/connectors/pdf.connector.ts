import { pdfToMarkdown } from "../helpers/pdf-to-markdown.js";
import { readSourceFile } from "../helpers/read-source-file.js";
import { assertIsPdf } from "../helpers/validate-pdf.js";
import type { Connector } from "../types/connector.js";

export const pdfConnector: Connector = {
  async extract(source) {
    const raw = await readSourceFile(source.path);
    assertIsPdf(raw.content);
    return raw;
  },

  async transform(source, raw) {
    const { title, markdown } = await pdfToMarkdown(raw.content);
    return {
      id: source.id,
      source: source.path,
      title,
      text: markdown,
      updatedAt: raw.updatedAt,
      allowedGroups: source.allowedGroups,
    };
  },
};
