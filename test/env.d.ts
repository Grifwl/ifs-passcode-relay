import type { D1Migration } from "@cloudflare/vitest-plugin";
import type { Env as WorkerEnv } from "../src/env.js";

declare global {
  namespace Cloudflare {
    /** The Worker's own bindings plus the migrations injected by `vitest.config.ts`. */
    interface Env extends WorkerEnv {
      TEST_MIGRATIONS: D1Migration[];
    }
  }
}
