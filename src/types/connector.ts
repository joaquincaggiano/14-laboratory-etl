import type { CanonicalDocument } from "./canonical-document.js";
import type { Source } from "./source.js";

/** Copia en bruto de una fuente, tal como se guarda en bronze/ */
export interface RawData {
  content: Buffer;
  extension: string;
  updatedAt: string;
}

/** Estrategia que sabe leer y normalizar un tipo de fuente */
export interface Connector {
  extract(source: Source): Promise<RawData>;
  transform(source: Source, raw: RawData): Promise<CanonicalDocument>;
}
