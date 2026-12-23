import { fileURLToPath, URL } from "node:url";

export default {
  root: "public",
  resolve: {
    alias: [
      {
        find: /^@desrius\/platform-client$/,
        replacement: fileURLToPath(new URL("../imantas-platform/packages/platform-client/src/index.ts", import.meta.url))
      },
      {
        find: /^@desrius\/app-config$/,
        replacement: fileURLToPath(new URL("../imantas-platform/packages/app-config/src/index.ts", import.meta.url))
      },
      {
        find: /^@desrius\/auth-client$/,
        replacement: fileURLToPath(new URL("../imantas-platform/packages/auth-client/src/index.ts", import.meta.url))
      }
    ]
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true
  }
};
