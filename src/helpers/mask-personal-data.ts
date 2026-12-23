const CLIENT_MASK = "[cliente]";
const PHONE_MASK = "[teléfono]";

// Teléfonos españoles de 9 cifras, con o sin prefijo (+34 / 0034) y con
// espacios, puntos o guiones entre las cifras.
const PHONE_REGEX =
  /(?<![\p{L}\d])(?:(?:\+|00)34[\s.-]?)?[6789]\d(?:[\s.-]?\d){7}(?!\d)/gu;

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Sustituye el nombre completo de cada cliente y también cada una de sus
 * partes, porque en los mensajes a veces aparece solo el nombre de pila.
 */
export function maskNames(text: string, names: string[]): string {
  const variants = names
    .flatMap((name) => [name, ...name.split(/\s+/)])
    .filter((variant) => variant.length >= 3)
    // Las más largas primero, para que "Ana López" sea un solo [cliente]
    .sort((a, b) => b.length - a.length);

  if (variants.length === 0) return text;

  const pattern = new RegExp(
    `(?<!\\p{L})(?:${variants.map(escapeRegex).join("|")})(?!\\p{L})`,
    "giu",
  );
  return text.replace(pattern, CLIENT_MASK);
}

export function maskPhones(text: string): string {
  return text.replace(PHONE_REGEX, PHONE_MASK);
}
