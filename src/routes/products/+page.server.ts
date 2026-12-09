import { getProducts } from '#lib/data/api';

export async function load() {
  return { products: await getProducts() };
}
