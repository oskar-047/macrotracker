export function parseBoolean(value: unknown): boolean {
  if (value === undefined) {
    return false;
  }

  const normalizedValue = String(value).toLowerCase();

  if (["1", "true"].includes(normalizedValue)) {
    return true;
  }

  if (["0", "false"].includes(normalizedValue)) {
    return false;
  }

  throw new Error(`Invalid boolean environment value: ${String(value)}`);
}
