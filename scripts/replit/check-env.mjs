import { hostingConfig } from "../../frontend/src/lib/server/sandbox.mjs";

try {
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 20 || (major === 20 && minor < 9)) throw new Error("Node.js 20.9 or newer is required");
  hostingConfig();
} catch (error) {
  // Report only our configuration errors, never URL values or environment data.
  console.error(error instanceof TypeError ? "Invalid hosting URL configuration" : error.message);
  process.exitCode = 1;
}
