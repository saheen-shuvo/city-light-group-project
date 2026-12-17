import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface VisitStore {
  total: number;
  byDate: Record<string, number>;
}

const getStorePath = () => path.join(process.cwd(), ".data", "visits.json");

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

async function readStore(): Promise<VisitStore> {
  try {
    const content = await readFile(getStorePath(), "utf8");
    const parsed = JSON.parse(content) as Partial<VisitStore>;

    return {
      total:
        typeof parsed.total === "number" && Number.isFinite(parsed.total)
          ? parsed.total
          : 0,
      byDate:
        parsed.byDate && typeof parsed.byDate === "object"
          ? parsed.byDate
          : {},
    };
  } catch {
    return { total: 0, byDate: {} };
  }
}

async function writeStore(store: VisitStore) {
  const storePath = getStorePath();
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(store, null, 2), "utf8");
}

function buildStats(store: VisitStore) {
  const today = new Date();
  const todayKey = toDateKey(today);
  const last7Days: Array<{ date: string; label: string; visits: number }> = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    const key = toDateKey(date);

    last7Days.push({
      date: key,
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      visits: store.byDate[key] ?? 0,
    });
  }

  return {
    total: store.total,
    today: store.byDate[todayKey] ?? 0,
    last7Days,
  };
}

export async function GET() {
  const store = await readStore();

  return NextResponse.json({
    success: true,
    statusCode: 200,
    message: "Visit stats retrieved successfully",
    data: buildStats(store),
  });
}

export async function POST() {
  const store = await readStore();
  const todayKey = toDateKey(new Date());

  store.total += 1;
  store.byDate[todayKey] = (store.byDate[todayKey] ?? 0) + 1;

  // Keep the store small by only retaining roughly the last year of dates.
  const sortedDates = Object.keys(store.byDate).sort();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 365);
  const cutoffKey = toDateKey(cutoff);
  for (const key of sortedDates) {
    if (key < cutoffKey) {
      delete store.byDate[key];
    }
  }

  await writeStore(store);

  return NextResponse.json(
    {
      success: true,
      statusCode: 200,
      message: "Visit recorded successfully",
      data: buildStats(store),
    },
    { status: 200 },
  );
}
