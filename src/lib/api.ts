export const API_URL = "http://localhost:5000/api/auth"; // backend base url

export async function apiRequest(
  endpoint: string,
  method: string,
  data?: any,
  token?: string
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.error || "Request failed");
  }
  return result;
}
