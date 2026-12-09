import { error } from '@sveltejs/kit';
import { getProduct } from '#lib/data/api';

export async function load({ params }) {
  const product = await getProduct(params.id);
  if (!product) {
    throw error(404, 'Product not found');
  }
  return { product };
}
