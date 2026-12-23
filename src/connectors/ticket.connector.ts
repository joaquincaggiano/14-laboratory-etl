import { readFile } from "node:fs/promises";
import { maskNames, maskPhones } from "../helpers/mask-personal-data.js";
import type { Connector } from "../types/connector.js";

interface Ticket {
  id: string;
  product: string;
  status: string;
  updatedAt: string;
  messages: { author: string; text: string }[];
}

// Cualquier autor que no sea del equipo de soporte es un cliente
const isAgent = (author: string) => author.includes("Soporte Vitalcore");

export const ticketConnector: Connector = {
  async extract(source) {
    const tickets: Ticket[] = JSON.parse(await readFile(source.path, "utf-8"));
    const ticket = tickets.find(({ id }) => id === source.id);
    if (!ticket)
      throw new Error(`No existe el ticket ${source.id} en ${source.path}`);

    return {
      content: Buffer.from(JSON.stringify(ticket, null, 2)),
      extension: ".json",
      updatedAt: ticket.updatedAt,
    };
  },

  async transform(source, raw) {
    const ticket: Ticket = JSON.parse(raw.content.toString("utf-8"));
    const clients = [
      ...new Set(
        ticket.messages.map((m) => m.author).filter((a) => !isAgent(a)),
      ),
    ];
    const mask = (text: string) => maskNames(maskPhones(text), clients);

    const conversation = ticket.messages
      .map((m) => `**${mask(m.author)}:** ${mask(m.text)}`)
      .join("\n\n");
    const title = `Ticket ${ticket.id}: ${ticket.product}`;

    return {
      id: source.id,
      source: source.path,
      title,
      text: `# ${title}\n\n**Estado:** ${ticket.status}\n\n## Conversación\n\n${conversation}`,
      updatedAt: raw.updatedAt,
      allowedGroups: source.allowedGroups,
    };
  },
};
