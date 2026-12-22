import { defineConfig } from "vitest/config"

/**
 * Two projects, split by file extension: `*.test.ts` is logic and runs in
 * plain Node; `*.test.tsx` renders components and gets a DOM.
 */
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    unstubEnvs: true,
    unstubGlobals: true,
    projects: [
      {
        test: {
          name: "logic",
          environment: "node",
          include: ["{app,components,lib}/**/*.test.ts", "*.test.ts"],
        },
      },
      {
        test: {
          name: "components",
          environment: "happy-dom",
          include: ["{app,components}/**/*.test.tsx"],
          setupFiles: ["./vitest.setup.ts"],
        },
      },
    ],
  },
})
