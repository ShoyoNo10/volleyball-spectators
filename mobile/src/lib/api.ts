export const API_BASE = "https://www.volleylive.mn";

export function apiUrl(path: string) {
  return `${API_BASE}${path}`;
}