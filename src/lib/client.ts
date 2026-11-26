// Kleine Fetch-Helfer für Client-Komponenten
export async function api<T = Record<string, unknown>>(
  url: string,
  options: { method?: string; body?: unknown } = {},
): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  const res = await fetch(url, {
    method: options.method ?? (options.body ? "POST" : "GET"),
    headers: options.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });
  let data: T & { error?: string };
  try {
    data = await res.json();
  } catch {
    data = { error: "Unerwartete Antwort vom Server." } as T & { error?: string };
  }
  return { ok: res.ok, status: res.status, data };
}

export const chfClient = (amount: number) =>
  `CHF ${Number.isInteger(amount) ? `${amount}.–` : amount.toFixed(2)}`;
