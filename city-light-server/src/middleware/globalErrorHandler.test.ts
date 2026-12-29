import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Request, Response } from "express";
import { Prisma } from "../../prisma/generated/prisma/client";
import { globalErrorHandler } from "./globalErrorHandler";

const handle = (code: string) => {
  let status = 0;
  let body: { message?: string } = {};
  const res = {
    status(value: number) {
      status = value;
      return this;
    },
    json(value: { message?: string }) {
      body = value;
    },
  } as unknown as Response;
  const error = new Prisma.PrismaClientKnownRequestError("table public.secret is missing", {
    code,
    clientVersion: "test",
  });

  globalErrorHandler(error, { method: "GET", path: "/" } as Request, res, () => {});

  return { status, message: body.message };
};

describe("database errors", () => {
  it("reports a server fault as 500 without its details", (t) => {
    const log = t.mock.method(console, "error", () => {});

    assert.deepEqual(handle("P2021"), { status: 500, message: "Something went wrong" });
    assert.equal(log.mock.callCount(), 1);
  });

  it("still reports the caller's mistakes as such", () => {
    assert.equal(handle("P2025").status, 404);
    assert.equal(handle("P2002").status, 409);
  });
});
