import { defineConfig } from "vitest/config";

// Tests de las funciones SQL (db/tests): necesitan TEST_DATABASE_URL. Ver db/tests/README.md.
export default defineConfig({
  test: {
    include: ["db/tests/**/*.test.ts"],
    // Todos usan la misma base: de a un archivo por vez.
    fileParallelism: false,
  },
});
