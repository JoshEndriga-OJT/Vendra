import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Full page loads after sign-in/out are intentional: they reset all client state.
  { rules: { "@next/next/no-location-assign-relative-destination": "off" } },
  // Store owners paste arbitrary image URLs, so next/image host allow-listing does not apply.
  { rules: { "@next/next/no-img-element": "off" } },
  globalIgnores([".next/**", "src/generated/**", "next-env.d.ts"]),
]);
