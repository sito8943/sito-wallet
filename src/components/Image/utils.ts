/** Absolute URLs pass through; API paths get the base URL prepended. */
export const resolveImageUrl = (endpoint: string, baseUrl: string) => {
  if (/^https?:\/\//i.test(endpoint)) return endpoint;
  return `${baseUrl}${endpoint}`;
};
