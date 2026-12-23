import { readFile, writeFile } from "node:fs/promises";
import { connectors } from "./connectors/index.js";
import { upsertDocument } from "./db/canonical-documents.js";
import { initSchema, pool } from "./db/client.js";
import { exportDocuments } from "./helpers/export-documents.js";
import { saveBronze } from "./helpers/save-bronze.js";
import type { Phase, PipelineReport } from "./types/report.js";
import type { Source } from "./types/source.js";

export async function runPipeline(sources: Source[]): Promise<PipelineReport> {
  const report: PipelineReport = {
    startedAt: new Date().toISOString(),
    finishedAt: "",
    loaded: [],
    errors: [],
  };

  for (const source of sources) {
    let phase: Phase = "extract";
    try {
      const connector = connectors[source.type];
      if (!connector)
        throw new Error(`Tipo de fuente desconocido: ${source.type}`);

      const raw = await connector.extract(source);
      await saveBronze(source.id, raw);

      phase = "transform";
      const document = await connector.transform(source, raw);

      phase = "load";
      await upsertDocument(document);
      report.loaded.push(document.id);
    } catch (error) {
      // Un fallo no detiene las demás fuentes
      const message = error instanceof Error ? error.message : String(error);
      report.errors.push({ id: source.id, phase, message });
    }
  }

  report.finishedAt = new Date().toISOString();
  return report;
}

async function main() {
  try {
    await initSchema();
    const sources: Source[] = JSON.parse(
      await readFile("fuentes.json", "utf-8"),
    );
    const report = await runPipeline(sources);
    await writeFile("informe.json", `${JSON.stringify(report, null, 2)}\n`);
    await exportDocuments(sources, report.loaded);
    console.log(report);
  } finally {
    await pool.end();
  }
}

await main();
