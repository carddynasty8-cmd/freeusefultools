/** Public connection settings only. No Stripe or privileged keys belong here. */
export function cloudConnection(
  runtime: { url?: string | undefined; key?: string | undefined },
  bundled: { url?: string | undefined; key?: string | undefined },
) {
  // Treat overrides as a pair: never send a key to a different project's URL.
  const connection = runtime.url && runtime.key ? runtime : bundled;
  if (!connection.url || !connection.key) {
    throw new Error("The public account connection settings are missing.");
  }
  return { url: connection.url, key: connection.key };
}