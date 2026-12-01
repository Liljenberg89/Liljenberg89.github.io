const PLACEHOLDER = /lorem|todo/i;

// Returns the path of every string in `value` that contains placeholder text.
export function findPlaceholders(value: unknown, path = 'content'): string[] {
  if (typeof value === 'string') {
    return PLACEHOLDER.test(value) ? [path] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      findPlaceholders(item, `${path}[${index}]`),
    );
  }
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, item]) =>
      findPlaceholders(item, `${path}.${key}`),
    );
  }
  return [];
}
