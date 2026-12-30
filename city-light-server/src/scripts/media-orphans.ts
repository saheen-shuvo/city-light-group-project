import path from "node:path";
import { parseArgs } from "node:util";
import dotenv from "dotenv";
import pg from "pg";
import { cleanUpOrphans, DEFAULT_AGE_DAYS } from "../module/media/media-orphans";

/**
 * npm run media:orphans -- --media-root /var/lib/citylight-media
 * Lists only. Add --apply to move the listed files into the trash folder.
 */

dotenv.config({ path: path.join(process.cwd(), ".env"), quiet: true });

const { values } = parseArgs({
  options: {
    "media-root": { type: "string" },
    "min-age-days": { type: "string" },
    apply: { type: "boolean", default: false },
    "allow-missing": { type: "boolean", default: false },
  },
});

const root = values["media-root"] ?? process.env.MEDIA_ROOT;
const databaseUrl = process.env.DATABASE_URL;

if (!root || !databaseUrl) {
  console.error("Set DATABASE_URL, and pass --media-root (or set MEDIA_ROOT).");
  process.exit(1);
}

/** All text in every table that mentions an upload folder. Read only. */
async function readReferences() {
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();

  try {
    await client.query("BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY");
    const { rows: columns } = await client.query<{ table: string; column: string }>(
      `SELECT c.table_name AS "table", c.column_name AS "column"
         FROM information_schema.columns c
         JOIN information_schema.tables t USING (table_schema, table_name)
        WHERE c.table_schema = current_schema() AND t.table_type = 'BASE TABLE'
          AND c.data_type IN ('text', 'character varying', 'json', 'jsonb', 'ARRAY')`,
    );
    const found: string[] = [];

    for (const { table, column } of columns) {
      const quoted = (name: string) => `"${name.replaceAll('"', '""')}"`;
      const { rows } = await client.query<{ value: string }>(
        `SELECT ${quoted(column)}::text AS value FROM ${quoted(table)}
          WHERE ${quoted(column)}::text ~* '(images|brochures)'`,
      );
      found.push(...rows.map((row) => row.value));
    }

    await client.query("ROLLBACK");
    return found;
  } finally {
    await client.end();
  }
}

try {
  const report = await cleanUpOrphans({
    root: path.resolve(root),
    readReferences,
    minAgeDays: values["min-age-days"] ? Number(values["min-age-days"]) : DEFAULT_AGE_DAYS,
    apply: values.apply,
    allowMissing: values["allow-missing"],
  });
  const kb = (bytes: number) => `${Math.ceil(bytes / 1024)} KB`;

  console.log(`Folder: ${path.resolve(root)}`);
  console.log(`Uploads found: ${report.scanned}`);
  console.log(`Unused but too new to touch: ${report.tooNew}`);
  console.log(`Orphans: ${report.orphans.length}`);
  for (const file of report.orphans) console.log(`  ${file.path}  ${kb(file.size)}`);

  if (report.missing.length > 0) {
    console.log(`Named in the database but not in this folder: ${report.missing.length}`);
    for (const url of report.missing) console.log(`  ${url}`);
  }

  if (!values.apply) {
    console.log("Dry run: nothing was changed. Add --apply to move the orphans to the trash.");
  } else if (report.trash) {
    console.log(`Moved ${report.moved.length} file(s) to ${report.trash}`);
  }

  if (report.failed.length > 0) {
    console.error(`Could not move: ${report.failed.join(", ")}`);
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
