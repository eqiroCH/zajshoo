/**
 * fetch-Wrapper für @netlify/blobs in der Next.js-Runtime auf Netlify.
 *
 * Die Blobs-Library verwirft bei 404 den Response-Body mit `res.body.cancel()`.
 * In der Next.js-Runtime kehrt dieser Aufruf nie zurück (Funktion läuft ins
 * 30-s-Timeout). Darum wird die Antwort hier komplett gelesen und als neue,
 * gepufferte Response zurückgegeben – deren cancel() ist sofort erledigt.
 */
export const bufferedFetch: typeof fetch = async (input, init) => {
  const res = await fetch(input, init);
  const nullBody = res.status === 204 || res.status === 304 || init?.method?.toUpperCase() === "HEAD";
  const body = nullBody ? null : await res.arrayBuffer();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
};
