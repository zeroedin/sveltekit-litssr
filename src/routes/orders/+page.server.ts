import { getOrders } from '#lib/data/api';

export async function load() {
  return { orders: await getOrders() };
}
