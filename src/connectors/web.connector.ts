import { htmlToMarkdown } from "../helpers/html-to-markdown.js";
import { readSourceFile } from "../helpers/read-source-file.js";
import type { Connector } from "../types/connector.js";

export const webConnector: Connector = {
  extract(source) {
    return readSourceFile(source.path);
  },

  async transform(source, raw) {
    const { title, markdown } = htmlToMarkdown(raw.content.toString("utf-8"));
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
