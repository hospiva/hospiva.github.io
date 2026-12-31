const hosts = new Set(["hospiva.github.io", "hospiva.net"]);

/** GitHub Pages reports the origin with http until HTTPS is enforced; the public address is always https. */
export function resolveSiteOrigin(reported: string | undefined): string {
  const url = new URL(reported || "https://hospiva.github.io");
  if (!hosts.has(url.host)) throw new Error(`Unexpected site host: ${url.host}`);
  return `https://${url.host}`;
}
