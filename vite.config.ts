import { Buffer } from "node:buffer";
import type { IncomingHttpHeaders, IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, loadEnv } from "vite";
import { handleJokeApiRequest, type JokeApiEnvironment } from "./src/server/joke-api-handler";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  Object.assign(process.env, env);

  return {
    plugins: [localApiPlugin(env)],
    server: {
      port: 5173,
      strictPort: true,
    },
  };
});

function localApiPlugin(env: Record<string, string>) {
  return {
    name: "local-joke-api",
    configureServer(server: {
      middlewares: {
        use: (
          handler: (
            req: IncomingMessage,
            res: ServerResponse,
            next: (error?: Error) => void,
          ) => void | Promise<void>,
        ) => void;
      };
    }) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url === undefined || !req.url.startsWith("/api/joke")) {
          next();
          return;
        }

        try {
          const body = await readNodeRequestBody(req);
          const webRequest = new Request(`http://${req.headers.host ?? "localhost:5173"}${req.url}`, {
            method: req.method ?? "GET",
            headers: toHeaders(req.headers),
            body: allowsRequestBody(req.method) ? body : undefined,
          });
          const webResponse = await handleJokeApiRequest(
            webRequest,
            env as JokeApiEnvironment,
          );

          res.statusCode = webResponse.status;
          webResponse.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });

          const buffer = Buffer.from(await webResponse.arrayBuffer());
          res.end(buffer);
        } catch (error) {
          next(error instanceof Error ? error : new Error("Local API middleware failed."));
        }
      });
    },
  };
}

function allowsRequestBody(method: string | undefined): boolean {
  return method !== undefined && method !== "GET" && method !== "HEAD";
}

async function readNodeRequestBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];

  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }

  return Buffer.concat(chunks).toString("utf8");
}

function toHeaders(headers: IncomingHttpHeaders): Headers {
  const nextHeaders = new Headers();

  for (const [key, value] of Object.entries(headers)) {
    if (value === undefined) {
      continue;
    }

    if (Array.isArray(value)) {
      nextHeaders.set(key, value.join(", "));
      continue;
    }

    nextHeaders.set(key, value);
  }

  return nextHeaders;
}
