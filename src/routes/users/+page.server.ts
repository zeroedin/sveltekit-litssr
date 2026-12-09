import { getUsers } from '#lib/data/api';

export async function load() {
  return { users: await getUsers() };
}
