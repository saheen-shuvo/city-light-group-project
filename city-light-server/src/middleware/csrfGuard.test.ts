import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import express from "express";
import { csrfGuard } from "./csrfGuard";
import { globalErrorHandler } from "./globalErrorHandler";

const APP = "https://app.example";

describe("csrfGuard", () => {
  let url = "";
  let server: Server;
  let writes = 0;

  before(async () => {
    const app = express();
    app.use("/api/admin", csrfGuard([`${APP}/`]));
    app.all("/api/admin/reviews", (_req, res) => {
      writes += 1;
      res.sendStatus(204);
    });
    app.use(globalErrorHandler);
    server = await new Promise((resolve) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
    });
    const address = server.address();
    url = `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}/api/admin/reviews`;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  const status = async (method: string, headers: Record<string, string>) =>
    (await fetch(url, { method, headers })).status;

  it("refuses forged cross-site writes of any content type", async () => {
    const before = writes;
    for (const type of [
      "application/x-www-form-urlencoded",
      "multipart/form-data; boundary=x",
      "text/plain",
      "application/json",
    ]) {
      for (const method of ["POST", "PATCH", "PUT", "DELETE"]) {
        const headers = { "content-type": type, "sec-fetch-site": "cross-site" };
        assert.equal(await status(method, { ...headers, origin: "https://evil.example" }), 403);
        assert.equal(await status(method, { ...headers, origin: "null" }), 403);
        assert.equal(await status(method, headers), 403);
      }
    }
    assert.equal(await status("POST", { origin: "https://evil.example" }), 403);
    assert.equal(await status("POST", { "sec-fetch-site": "same-site" }), 403);
    assert.equal(writes, before);
  });

  it("lets the web app, allowed origins, scripts and reads through", async () => {
    const multipart = { "content-type": "multipart/form-data; boundary=x" };
    // Through the /api proxy: same-origin, even if the origin is not listed.
    assert.equal(
      await status("POST", { ...multipart, "sec-fetch-site": "same-origin", origin: "https://x" }),
      204,
    );
    assert.equal(await status("PATCH", { origin: APP, "sec-fetch-site": "cross-site" }), 204);
    assert.equal(await status("POST", { origin: APP }), 204);
    assert.equal(await status("DELETE", {}), 204);
    assert.equal(await status("GET", { "sec-fetch-site": "cross-site" }), 204);
  });
});
