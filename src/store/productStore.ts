import type { Product } from '../types/product.js';

const products = new Map<string, Product>();

export const productStore = {
  getAll(): Product[] {
    return [...products.values()];
  },

  getById(id: string): Product | undefined {
    return products.get(id);
  },
};
