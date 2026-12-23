import { readFile, stat } from "node:fs/promises";
import { extname } from "node:path";
import type { RawData } from "../types/connector.js";

/** Lee un fichero y usa su fecha de modificación como updatedAt */
export async function readSourceFile(path: string): Promise<RawData> {
  const [content, stats] = await Promise.all([readFile(path), stat(path)]);
  return {
    content,
    extension: extname(path),
    updatedAt: stats.mtime.toISOString(),
  };
}
