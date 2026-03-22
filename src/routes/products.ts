import type { FastifyPluginAsync } from 'fastify';
import { validate as isUuid } from 'uuid';
import { productStore } from '../store/productStore.js';

export const productRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', async (_request, reply) => {
    return reply.code(200).send(productStore.getAll());
  });

  fastify.get('/:productId', async (request, reply) => {
    const { productId } = request.params as { productId: string };

    if (!isUuid(productId)) {
      return reply
        .code(400)
        .send({ message: 'Invalid product id: expected a UUID.' });
    }

    const product = productStore.getById(productId);
    if (!product) {
      return reply.code(404).send({ message: 'Product not found.' });
    }

    return reply.code(200).send(product);
  });
};
