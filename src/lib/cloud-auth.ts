import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

/** The generated browser bearer attacher remains installed in src/start.ts. */
export const requireCloudAuth = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const { authenticatedCloud } = await import("./cloud-auth.server");
  const context = await authenticatedCloud(getRequest().headers.get("authorization"));
  return next({ context });
});