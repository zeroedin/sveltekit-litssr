import { getUserProfile } from '#lib/data/api';

export async function load() {
  return { profile: await getUserProfile() };
}
