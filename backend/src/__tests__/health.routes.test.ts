import request from "supertest";
import { describe, expect, it, vi } from "vitest";

vi.mock("../lib/prisma", () => ({
  prisma: {},
}));

import { app } from "../app";

describe("health routes", () => {
  it("GET /api/health returns an ok response", async () => {
    const response = await request(app).get("/api/health").expect(200);

    expect(response.body.status).toBe("ok");
    expect(response.body.timestamp).toEqual(expect.any(String));
  });
});
