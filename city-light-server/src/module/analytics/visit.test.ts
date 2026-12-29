import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { describe, it } from "node:test";
import express from "express";
import { type AnalyticsDb, createAnalyticsService } from "./analytics.service";
import { createVisitRouter } from "./visit.route";

const KEY = "k".repeat(32);

const post = async (configured: string | undefined, given?: string) => {
  let recorded = 0;
  const app = express();
  app.use(
    createVisitRouter(
      {
        recordVisit: async () => {
          recorded += 1;
        },
      },
      configured,
    ),
  );
  app.use(((error, _req, res, _next) => {
    res.status(error.statusCode ?? 500).end();
  }) as express.ErrorRequestHandler);
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  const response = await fetch(`http://127.0.0.1:${port}/`, {
    method: "POST",
    headers: given ? { "x-visits-key": given } : {},
  });
  await new Promise((resolve) => server.close(resolve));

  return { status: response.status, recorded };
};

describe("site visits", () => {
  it("counts only what the web app reports", async () => {
    assert.deepEqual(await post(KEY, KEY), { status: 204, recorded: 1 });
    assert.deepEqual(await post(KEY, "wrong"), { status: 403, recorded: 0 });
    assert.deepEqual(await post(KEY), { status: 403, recorded: 0 });
    // Not configured, or too weak to trust: nobody may add visits.
    assert.deepEqual(await post(undefined, "undefined"), { status: 403, recorded: 0 });
    assert.deepEqual(await post("short", "short"), { status: 403, recorded: 0 });
  });

  it("reports a full week in Dhaka days, with zeros", async () => {
    const db = {
      chatDailyStat: {
        aggregate: async () => ({ _sum: { count: null } }),
        findMany: async () => [{ day: new Date("2026-12-29T00:00:00Z"), count: 4 }],
      },
    } as unknown as AnalyticsDb;
    // 01:00 on the 30th in Dhaka.
    const stats = await createAnalyticsService(db, () =>
      Date.parse("2026-12-29T19:00:00Z"),
    ).visits();

    assert.equal(stats.total, 0);
    assert.equal(stats.today, 0);
    assert.deepEqual(stats.last7Days.at(-2), { date: "2026-12-29", label: "Tue", visits: 4 });
    assert.equal(stats.last7Days.length, 7);
  });
});
