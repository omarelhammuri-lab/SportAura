import { defineConfig } from "vitest/config";

export default defineConfig({
  // Pin an inline tsconfig so esbuild does not walk up into the parent Expo
  // project's tsconfig (this package is self-contained).
  esbuild: { tsconfigRaw: "{}" },
  test: {
    include: ["test/**/*.test.ts"],
    environment: "node",
    globals: false,
  },
});
