export type ApiQueryValue = string | number | boolean | null | undefined;

export function buildApiUrl(baseUrl: string, query: Record<string, ApiQueryValue>): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) {
      searchParams.set(key, String(value));
    }
  }

  const queryString = searchParams.toString();
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}
