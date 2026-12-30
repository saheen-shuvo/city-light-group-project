import "server-only";
import { inflateSync } from "node:zlib";

/**
 * Screens an uploaded brochure. This is not a PDF parser or a virus scanner:
 * it checks that the file has the shape of a PDF and refuses the features a
 * brochure has no use for. The file itself is never changed.
 *
 * Kept free of `@/` imports so that its tests can load it with plain Node.
 */

export const MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024;
/** Total size the compressed object streams of one file may expand to. */
const MAX_INFLATED_BYTES = 50 * 1024 * 1024;

export type PdfProblem = "invalid" | "too-large" | "encrypted" | "active-content";

/** Scripts, programs, attached files and forms that send data elsewhere. */
const ACTIVE_NAMES =
  /\/(JavaScript|JS|Launch|EmbeddedFiles?|RichMedia|XFA|SubmitForm|ImportData|GoToE|GoToR)(?![A-Za-z0-9])/;

/** A name may spell any character as #xx, such as /J#53 for /JS. */
const decodeNames = (text: string) =>
  text.replace(/#([0-9A-Fa-f]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

/**
 * The parts of a file where actions can be declared: everything outside stream
 * data, plus the contents of object streams. Image and font data is skipped, so
 * that random bytes cannot look like a feature.
 */
function readDictionaries(data: Buffer): string | PdfProblem {
  const text = data.toString("latin1");
  const parts: string[] = [];
  // `stream` counts only directly after a dictionary.
  const opening = />>[\x00\t\n\f\r ]*stream(\r\n|\n|\r)/g;
  let copied = 0;
  let budget = MAX_INFLATED_BYTES;

  for (let match = opening.exec(text); match; match = opening.exec(text)) {
    const start = match.index + match[0].length;
    const end = text.indexOf("endstream", start);

    if (end < 0) return "invalid";

    const outside = text.slice(copied, start);
    const dictionary = decodeNames(outside.slice(outside.lastIndexOf(" obj") + 1));
    parts.push(outside);

    if (/\/ObjStm\b/.test(dictionary)) {
      // Anything but plain compression cannot be looked into.
      if (!/\/Filter\s*\[?\s*\/FlateDecode\s*\]?(?!\s*\/[A-Za-z0-9]+Decode)/.test(dictionary)) {
        return "invalid";
      }

      try {
        const inflated = inflateSync(data.subarray(start, end), {
          maxOutputLength: Math.max(budget, 1),
        });
        budget -= inflated.length;
        parts.push(inflated.toString("latin1"));
      } catch {
        return "invalid";
      }
    }

    copied = end;
    opening.lastIndex = end;
  }

  parts.push(text.slice(copied));

  return decodeNames(parts.join("\n"));
}

/** Why a file is not accepted as a brochure, or null when it is. */
export function findPdfProblem(data: Buffer): PdfProblem | null {
  if (data.length > MAX_PDF_SIZE_BYTES) return "too-large";

  const head = data.toString("latin1", 0, 16);
  // Writers may pad the end of a file, so look a little before it.
  const tail = data.toString("latin1", Math.max(0, data.length - 2048));
  const xref = [...tail.matchAll(/startxref\s+(\d+)\s+%%EOF/g)].at(-1);

  if (!/^%PDF-[12]\.\d/.test(head) || !xref || Number(xref[1]) >= data.length) {
    return "invalid";
  }

  const dictionaries = readDictionaries(data);

  if (dictionaries === "invalid") return "invalid";
  if (!/\d+\s+\d+\s+obj\b/.test(dictionaries)) return "invalid";
  // Encrypted object streams cannot be checked, nor opened without a password.
  if (/\/Encrypt(?![A-Za-z0-9])/.test(dictionaries)) return "encrypted";
  if (ACTIVE_NAMES.test(dictionaries)) return "active-content";

  return null;
}
