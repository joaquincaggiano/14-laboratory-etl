import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { findDocumentText } from "../db/canonical-documents.js";
import type { Source, SourceType } from "../types/source.js";

const EXPORT_DIR = "exportados";

export async function exportDocuments(sources: Source[], loadedIds: string[]) {
  await mkdir(EXPORT_DIR, { recursive: true });
  const types = new Set<SourceType>(sources.map((source) => source.type));

  for (const type of types) {
    const path = join(EXPORT_DIR, `${type}.md`);
    // Si esta vez no se carga ninguno, no debe quedar el de otra ejecución
    await rm(path, { force: true });

    const source = sources.find(
      (s) => s.type === type && loadedIds.includes(s.id),
    );
    if (!source) continue;

    const text = await findDocumentText(source.id);
    await writeFile(path, `${text}\n`);
  }
}
