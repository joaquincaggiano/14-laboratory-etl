import type { Connector } from "../types/connector.js";
import type { SourceType } from "../types/source.js";
import { pdfConnector } from "./pdf.connector.js";
import { ticketConnector } from "./ticket.connector.js";
import { webConnector } from "./web.connector.js";

/** Qué estrategia usar para cada tipo de fuente */
export const connectors: Record<SourceType, Connector> = {
  pdf: pdfConnector,
  web: webConnector,
  ticket: ticketConnector,
};
