import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import http from "node:http";

import { isAuthorizedRequest, isHealthcheckPath, isStagingAuthEnabled, sendUnauthorized } from "./auth.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const isProduction = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT) || 8080;

function getRequestOrigin(req) {
  const forwardedProto = req.headers["x-forwarded-proto"];
  const forwardedHost = req.headers["x-forwarded-host"];
  const protocol =
    typeof forwardedProto === "string" && forwardedProto.length > 0
      ? forwardedProto.split(",")[0]
      : "http";
  const host =
    typeof forwardedHost === "string" && forwardedHost.length > 0
      ? forwardedHost
      : req.headers.host || `localhost:${port}`;

  return `${protocol}://${host}`;
}

function escapeForInlineScript(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

function injectIntoTemplate(template, renderResult) {
  const stateScript = `<script>window.__REACT_QUERY_STATE__=${escapeForInlineScript(renderResult.dehydratedState)};</script>`;

  return template
    .replace("<!--app-head-->", renderResult.head || "")
    .replace("<!--app-html-->", renderResult.appHtml || "")
    .replace("<!--react-query-state-->", stateScript);
}

function injectFallbackIntoTemplate(template) {
  return template
    .replace("<!--app-head-->", "")
    .replace("<!--app-html-->", "")
    .replace("<!--react-query-state-->", "<script>window.__REACT_QUERY_STATE__=undefined;</script>");
}

function contentTypeFor(filePath) {
  if (filePath.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
  if (filePath.endsWith(".json")) return "application/json; charset=utf-8";
  if (filePath.endsWith(".svg")) return "image/svg+xml";
  if (filePath.endsWith(".png")) return "image/png";
  if (filePath.endsWith(".jpg") || filePath.endsWith(".jpeg")) return "image/jpeg";
  if (filePath.endsWith(".webp")) return "image/webp";
  if (filePath.endsWith(".ico")) return "image/x-icon";
  if (filePath.endsWith(".txt")) return "text/plain; charset=utf-8";
  if (filePath.endsWith(".woff2")) return "font/woff2";
  return "application/octet-stream";
}

function shouldHandleHealthcheck(req, res) {
  if (!isHealthcheckPath(req.url)) {
    return false;
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end("ok");
  return true;
}

function shouldRequireAuth(req, res) {
  if (!isStagingAuthEnabled(process.env)) {
    return false;
  }

  if (isHealthcheckPath(req.url)) {
    return false;
  }

  if (isAuthorizedRequest(req.headers.authorization, process.env)) {
    return false;
  }

  sendUnauthorized(res);
  return true;
}

async function tryServeStaticFile(req, res, clientDistDir) {
  let requestPath;
  try {
    requestPath = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
  } catch {
    return false;
  }
  if (requestPath === "/") {
    return false;
  }

  const normalizedPath = requestPath.replace(/^\/+/, "");
  const filePath = path.resolve(clientDistDir, normalizedPath);

  if (!filePath.startsWith(clientDistDir)) {
    return false;
  }

  try {
    const stats = await fs.stat(filePath);
    if (!stats.isFile()) {
      return false;
    }

    res.statusCode = 200;
    res.setHeader("Content-Type", contentTypeFor(filePath));
    createReadStream(filePath).pipe(res);
    return true;
  } catch {
    return false;
  }
}

function sendHtml(res, html, status = 200) {
  res.statusCode = status;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(html);
}

async function createDevServer() {
  const { createServer: createViteServer } = await import("vite");

  const vite = await createViteServer({
    root,
    appType: "custom",
    server: {
      middlewareMode: true,
    },
  });

  const server = http.createServer((req, res) => {
    if (shouldHandleHealthcheck(req, res)) {
      return;
    }

    if (shouldRequireAuth(req, res)) {
      return;
    }

    vite.middlewares(req, res, async () => {
      const url = req.url || "/";

      try {
        let template = await fs.readFile(path.resolve(root, "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);

        const { render } = await vite.ssrLoadModule("/src/entry-server.tsx");
        const renderResult = await render(url, { origin: getRequestOrigin(req) });
        const html = injectIntoTemplate(template, renderResult);
        sendHtml(res, html, renderResult.status);
      } catch (error) {
        vite.ssrFixStacktrace(error);
        console.error("[SSR] render failed, falling back to CSR shell", error);

        try {
          let template = await fs.readFile(path.resolve(root, "index.html"), "utf-8");
          template = await vite.transformIndexHtml(url, template);
          sendHtml(res, injectFallbackIntoTemplate(template), 200);
        } catch (fallbackError) {
          console.error("[SSR] fallback shell failed", fallbackError);
          res.statusCode = 500;
          res.end("Internal Server Error");
        }
      }
    });
  });

  server.listen(port, () => {
    console.log(`[SSR] Dev server running on http://localhost:${port}`);
  });
}

async function createProdServer() {
  const clientDistDir = path.resolve(root, "dist/client");
  const serverEntryUrl = pathToFileURL(path.resolve(root, "dist/server/entry-server.js")).href;

  const template = await fs.readFile(path.resolve(clientDistDir, "index.html"), "utf-8");
  const { render } = await import(serverEntryUrl);

  const server = http.createServer(async (req, res) => {
    if (shouldHandleHealthcheck(req, res)) {
      return;
    }

    if (shouldRequireAuth(req, res)) {
      return;
    }

    if (await tryServeStaticFile(req, res, clientDistDir)) {
      return;
    }

    const url = req.url || "/";

    try {
      const renderResult = await render(url, { origin: getRequestOrigin(req) });
      const html = injectIntoTemplate(template, renderResult);
      sendHtml(res, html, renderResult.status);
    } catch (error) {
      console.error("[SSR] render failed in production, falling back to CSR shell", error);
      sendHtml(res, injectFallbackIntoTemplate(template), 200);
    }
  });

  server.listen(port, () => {
    console.log(`[SSR] Prod server running on http://localhost:${port}`);
  });
}

if (isProduction) {
  await createProdServer();
} else {
  await createDevServer();
}
