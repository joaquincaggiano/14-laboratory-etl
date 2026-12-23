const PDF_SIGNATURE = "%PDF-";

export function assertIsPdf(content: Buffer): void {
  const header = content.subarray(0, PDF_SIGNATURE.length).toString("latin1");
  if (header !== PDF_SIGNATURE) {
    throw new Error(`El fichero no es un PDF: no empieza por ${PDF_SIGNATURE}`);
  }
}
