import { extractTextItems, getDocumentProxy } from "unpdf";

interface Line {
  text: string;
  x: number;
  y: number;
  page: number;
  fontSize: number;
}

interface Block {
  kind: "heading" | "paragraph" | "item";
  level: number;
  text: string;
}

/**
 * Un PDF guarda posiciones, no estructura. El Markdown se reconstruye así:
 * - título: letra más grande que la del cuerpo
 * - elemento de lista: línea sangrada respecto al margen
 * - párrafo nuevo: salto vertical mayor que el interlineado
 */
export async function pdfToMarkdown(
  content: Buffer,
): Promise<{ title: string; markdown: string }> {
  // Se pasa una copia: PDF.js puede quedarse con el buffer que recibe
  const pdf = await getDocumentProxy(new Uint8Array(content));
  const { items } = await extractTextItems(pdf);

  const lines: Line[] = [];
  items.forEach((pageItems, page) => {
    for (const item of pageItems) {
      if (!item.str.trim()) continue;
      const last = lines.at(-1);
      if (last && last.page === page && Math.abs(last.y - item.y) < 2) {
        const needsSpace = !last.text.endsWith(" ") && !item.str.startsWith(" ");
        const gap = item.x - last.x;
        last.text += (needsSpace && gap > 0 ? " " : "") + item.str;
      } else {
        lines.push({ text: item.str, x: item.x, y: item.y, page, fontSize: item.fontSize });
      }
    }
  });

  if (lines.length === 0) throw new Error("El PDF no contiene texto");

  // El tamaño de letra del cuerpo es el que acumula más caracteres
  const charsBySize = new Map<number, number>();
  for (const line of lines) {
    const size = Math.round(line.fontSize);
    charsBySize.set(size, (charsBySize.get(size) ?? 0) + line.text.length);
  }
  const bodySize = [...charsBySize].sort((a, b) => b[1] - a[1])[0]![0];
  const headingSizes = [...charsBySize.keys()]
    .filter((size) => size > bodySize)
    .sort((a, b) => b - a);
  const margin = Math.min(...lines.map((line) => line.x));

  const blocks: Block[] = [];
  let previous: Line | undefined;

  for (const line of lines) {
    const text = line.text.replace(/\s+/g, " ").trim();
    const level = headingSizes.indexOf(Math.round(line.fontSize)) + 1;
    const kind = level > 0 ? "heading" : line.x > margin + 5 ? "item" : "paragraph";
    const block = blocks.at(-1);

    const isClose =
      previous !== undefined &&
      previous.page === line.page &&
      previous.y - line.y < line.fontSize * 1.8;
    // Chrome dibuja las viñetas como gráficos: un elemento continúa en la
    // línea siguiente si todavía no ha terminado en punto.
    const continues =
      block?.kind === kind &&
      isClose &&
      (kind !== "item" || !/[.:]$/.test(block.text));

    if (block && continues) block.text += ` ${text}`;
    else blocks.push({ kind, level, text });
    previous = line;
  }

  const markdown = blocks
    .map((block, index) => {
      const prefix =
        block.kind === "heading"
          ? `${"#".repeat(block.level)} `
          : block.kind === "item"
            ? "- "
            : "";
      const isSameList = block.kind === "item" && blocks[index - 1]?.kind === "item";
      return `${index === 0 ? "" : isSameList ? "\n" : "\n\n"}${prefix}${block.text}`;
    })
    .join("");

  const title = blocks.find((block) => block.kind === "heading")?.text ?? blocks[0]!.text;
  return { title, markdown };
}
