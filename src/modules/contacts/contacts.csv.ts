/** Lecture d'un CSV de contacts : name,phone[,tags separes par | ou ;] (en-tete optionnel). */
import { tryNormalizeChatId } from "../../common/phone.js"
import type { ContactInput } from "./contacts.service.js"

const isHeader = (cols: string[]) => /name|nom/i.test(cols[0] ?? "") && /phone|tel|num/i.test(cols[1] ?? "")
const splitColumns = (line: string) => line.split(/[,;\t]/).map((c) => c.trim().replace(/^"|"$/g, ""))

export function parseContactsCsv(csv: string): { rows: ContactInput[]; errors: string[] } {
  const rows: ContactInput[] = []
  const errors: string[] = []
  const lines = csv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)

  for (const [i, line] of lines.entries()) {
    const cols = splitColumns(line)
    if (i === 0 && isHeader(cols)) continue
    const [name, phone, ...rest] = cols
    if (!name || !phone || !tryNormalizeChatId(phone)) {
      errors.push(`Ligne ${i + 1} ignoree : "${line}"`)
      continue
    }
    rows.push({ name, phone, tags: rest.flatMap((t) => t.split("|")).filter(Boolean) })
  }
  return { rows, errors }
}
