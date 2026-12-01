// Flashcard Coach server: serves the bundled SPA and REST/AI APIs on loopback only.
// Bun built-ins only, no node_modules: `space app build` packs these files as they are.
import page from "./public/index.html";
import { ask } from "./model.ts";
import { createApiHandler } from "./src/api.ts";
import { FlashcardStore } from "./src/db.ts";

const port = Number(process.env.PORT) || 8710;
const store = new FlashcardStore();
const handleApi = createApiHandler(store, ask);

const server = Bun.serve({
  hostname: "127.0.0.1",
  port,
  // Bun closes a request idle for 10 s by default; AI generation and quiz calls can take longer.
  idleTimeout: 255,
  // Without this Bun serves the page in development mode, keeping a hot-reload socket open.
  development: false,
  routes: {
    "/": page,
    "/healthz": new Response("ok"),
  },
  fetch(req) {
    return handleApi(req);
  },
});

const shutdown = () => {
  try {
    server.stop(true);
    store.close();
  } finally {
    process.exit(0);
  }
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

console.log(`flashcard-coach listening on http://127.0.0.1:${port}`);
