/**
 * Échappe une cellule CSV. Les noms viennent des utilisateurs : une cellule qui commence par
 * `= + - @` serait lue comme une formule par Excel, on la neutralise avec une apostrophe.
 */
export function csvCell(value: string | number): string {
  let text = String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",;\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Construit un CSV (séparateur « ; », ouverture directe dans Excel en français). */
export function toCsv(header: string[], rows: (string | number)[][]): string {
  return [header, ...rows].map((row) => row.map(csvCell).join(";")).join("\r\n")
}

/** Télécharge un CSV (avec BOM pour que les accents s'affichent bien dans Excel). */
export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
