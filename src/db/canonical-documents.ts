import type { CanonicalDocument } from "../types/canonical-document.js";
import { pool } from "./client.js";

export async function upsertDocument(doc: CanonicalDocument): Promise<void> {
  await pool.query(
    `INSERT INTO canonical_documents (id, source, title, text, updated_at, allowed_groups)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (id) DO UPDATE SET
       source = EXCLUDED.source,
       title = EXCLUDED.title,
       text = EXCLUDED.text,
       updated_at = EXCLUDED.updated_at,
       allowed_groups = EXCLUDED.allowed_groups`,
    [doc.id, doc.source, doc.title, doc.text, doc.updatedAt, doc.allowedGroups],
  );
}

export async function findDocumentText(id: string): Promise<string> {
  const { rows } = await pool.query<{ text: string }>(
    "SELECT text FROM canonical_documents WHERE id = $1",
    [id],
  );
  if (!rows[0]) throw new Error(`No existe el documento ${id}`);
  return rows[0].text;
}
