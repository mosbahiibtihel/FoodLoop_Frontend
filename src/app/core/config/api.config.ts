/** Centralized base URL for the local JSON Server API. */
export const API_BASE_URL = "http://localhost:3000";

export function apiUrl(path: string): string {
  return `${API_BASE_URL}/${path.replace(/^\/+/, "")}`;
}
