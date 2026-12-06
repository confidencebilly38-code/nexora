export function createSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function slugifyWithId(name: string, id: string): string {
  const slug = createSlug(name);
  return `${slug}-${id.slice(-8)}`;
}

export function extractIdFromSlug(slug: string): string | null {
  const match = slug.match(/([a-z0-9]{8,})$/);
  return match ? match[1] : null;
}

export function generateUniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>
): Promise<string> {
  let slug = createSlug(base);
  let counter = 1;

  while (await exists(slug)) {
    slug = `${createSlug(base)}-${counter}`;
    counter++;
  }

  return Promise.resolve(slug);
}