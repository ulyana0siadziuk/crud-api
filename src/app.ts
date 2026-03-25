import Fastify from 'fastify';
import { productRoutes } from './routes/products.js';

export async function buildApp() {
  const app = Fastify({ logger: false });

  await app.register(productRoutes, { prefix: '/api/products' });

  app.setNotFoundHandler((_request, reply) => {
    reply.status(404).send({
      message: 'The requested resource was not found.',
    });
  });

  app.setErrorHandler((_error, _request, reply) => {
    reply.status(500).send({
      message: 'An unexpected error occurred while processing your request.',
    });
  });

  return app;
}
