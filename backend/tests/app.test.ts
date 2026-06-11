import request from "supertest";
import { app } from "../src/app.js";

describe("app", () => {
  it("returns health status", async () => {
    const response = await request(app).get("/health").expect(200);

    expect(response.body.status).toBe("ok");
  });
});
