import { randomUUID } from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { validate as isUuid } from "uuid";
import { buildApp } from "../src/app.js";
import type { FastifyInstance } from "fastify";

describe("products API (partial)", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /api/products returns 200 and an empty array", async () => {
    const res = await app.inject({ method: "GET", url: "/api/products" });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toEqual([]);
  });

  it("GET /api/products/:id returns 400 when id is not a valid UUID", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/products/not-a-uuid",
    });
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.body) as { message: string };
    expect(body.message).toBeTruthy();
  });

  it("GET /api/products/:id returns 404 when UUID is valid but product is missing", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/api/products/${randomUUID()}`,
    });
    expect(res.statusCode).toBe(404);
    const body = JSON.parse(res.body) as { message: string };
    expect(body.message).toBeTruthy();
  });

  it("GET /unknown returns 404 with a friendly message", async () => {
    const res = await app.inject({ method: "GET", url: "/unknown" });
    expect(res.statusCode).toBe(404);
    const body = JSON.parse(res.body) as { message: string };
    expect(body.message).toBeTruthy();
  });

  it("POST /api/products creates a new product and returns 201", async () => {
    const payload = {
      name: "iPhone",
      description: "Phone",
      price: 100,
      category: "electronics",
      inStock: true,
    };

    const res = await app.inject({
      method: "POST",
      url: "/api/products",
      headers: { "content-type": "application/json" },
      payload,
    });

    expect(res.statusCode).toBe(201);
    const body = JSON.parse(res.body) as {
      id: string;
      name: string;
      description: string;
      price: number;
      category: string;
      inStock: boolean;
    };

    expect(isUuid(body.id)).toBe(true);
    expect(body.name).toBe(payload.name);
    expect(body.description).toBe(payload.description);
    expect(body.price).toBe(payload.price);
    expect(body.category).toBe(payload.category);
    expect(body.inStock).toBe(payload.inStock);
  });

  it("POST /api/products returns 400 when price is not positive", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/products",
      headers: { "content-type": "application/json" },
      payload: {
        name: "Test",
        description: "Test",
        price: 0,
        category: "books",
        inStock: true,
      },
    });

    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.body) as { message: string };
    expect(body.message).toBeTruthy();
  });
});
