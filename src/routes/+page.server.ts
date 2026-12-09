import { getDashboardStats } from '#lib/data/api';

export async function load() {
  return getDashboardStats();
}
