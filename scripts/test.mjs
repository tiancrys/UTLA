import { build } from "vite";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
const output = await mkdtemp(join(tmpdir(), "utla-tests-"));
try {
  await build({
    configFile: false,
    logLevel: "error",
    ssr: { noExternal: true },
    build: {
      ssr: "tests/campus.test.ts",
      outDir: output,
      emptyOutDir: true,
      rollupOptions: { output: { entryFileNames: "campus.test.mjs" } },
    },
  });
  const result = spawnSync(
    process.execPath,
    [
      "--import",
      new URL("../tests/storage.mjs", import.meta.url).href,
      "--test",
      join(output, "campus.test.mjs"),
    ],
    { stdio: "inherit" },
  );
  process.exitCode = result.status ?? 1;
} finally {
  await rm(output, { recursive: true, force: true });
}
