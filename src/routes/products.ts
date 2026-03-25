import type { FastifyPluginAsync } from "fastify";
import { validate as isUuid } from "uuid";
import { z } from "zod";
import { productStore } from "../store/productStore.js";

const createProductSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  category: z.string().min(1),
  inStock: z.boolean(),
});

export const productRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", async (_request, reply) => {
    return reply.code(200).send(productStore.getAll());
  });

  fastify.post("/", async (request, reply) => {
    const parsed = createProductSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: "Invalid request body." });
    }

    const product = productStore.create(parsed.data);
    return reply.code(201).send(product);
  });

  fastify.get("/:productId", async (request, reply) => {
    const { productId } = request.params as { productId: string };

    if (!isUuid(productId)) {
      return reply
        .code(400)
        .send({ message: "Invalid product id: expected a UUID." });
    }

    const product = productStore.getById(productId);
    if (!product) {
      return reply.code(404).send({ message: "Product not found." });
    }

    return reply.code(200).send(product);
  });
};
