import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { RawData } from "../types/connector.js";

const BRONZE_DIR = "bronze";

/** Guarda la copia en bruto con la fecha de lectura en el nombre */
export async function saveBronze(
  id: string,
  raw: RawData,
  readAt = new Date(),
) {
  const date = readAt.toISOString().replaceAll(":", "-");
  await mkdir(BRONZE_DIR, { recursive: true });
  await writeFile(
    join(BRONZE_DIR, `${date}_${id}${raw.extension}`),
    raw.content,
  );
}
