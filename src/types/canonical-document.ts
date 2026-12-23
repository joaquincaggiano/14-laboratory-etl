export interface CanonicalDocument {
  id: string;
  source: string;
  title: string;
  /** Contenido en Markdown */
  text: string;
  /** Fecha en formato ISO 8601 */
  updatedAt: string;
  allowedGroups: string[];
}
