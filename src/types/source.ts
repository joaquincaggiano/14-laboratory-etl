export type SourceType = "pdf" | "web" | "ticket";

/** Entrada del inventario fuentes.json */
export interface Source {
  id: string;
  type: SourceType;
  path: string;
  allowedGroups: string[];
}
