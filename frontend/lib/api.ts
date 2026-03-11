import Constants from "expo-constants";

const getBaseUrl = () => {
  const extra = Constants.expoConfig?.extra as { backendUrl?: string } | undefined;
  const fromExpoConfig = extra?.backendUrl;
  const fromEnv = process.env.EXPO_PUBLIC_BACKEND_URL;
  const resolved = fromExpoConfig || fromEnv;
  if (!resolved) {
    throw new Error("Backend URL is missing. Configure EXPO_PUBLIC_BACKEND_URL.");
  }
  return `${resolved}/api`;
};

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${getBaseUrl()}${path}`);
  if (!response.ok) {
    const err = await response.text();
    throw new Error(err || "Request failed");
  }
  return (await response.json()) as T;
}

export async function apiPost<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${getBaseUrl()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const err = await response.text();
    throw new Error(err || "Request failed");
  }
  return (await response.json()) as T;
}
