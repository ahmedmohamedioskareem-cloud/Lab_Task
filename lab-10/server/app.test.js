const request = require("supertest");
const app = require("./app");

describe("GET /api/health", () => {
  it("returns an ok status without connecting to MongoDB", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ status: "ok" });
  });
});
