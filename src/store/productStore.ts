import { randomUUID } from "node:crypto";
import type { Product } from "../types/product.js";

const products = new Map<string, Product>();

export const productStore = {
  create(data: Omit<Product, "id">): Product {
    const id = randomUUID();
    const product: Product = { id, ...data };
    products.set(id, product);
    return product;
  },

  getAll(): Product[] {
    return [...products.values()];
  },

  getById(id: string): Product | undefined {
    return products.get(id);
  },
};
