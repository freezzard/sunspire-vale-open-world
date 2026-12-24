// Tiny static server for playing Sunspire Vale locally.
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const gameRootDir = join(dirname(fileURLToPath(import.meta.url)), "game");
const mimeByExtension: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg"
};

const valeServer = createServer((requestMessage, responseMessage) => {
  const requestPath = decodeURIComponent((requestMessage.url || "/").split("?")[0]);
  const relativePath = requestPath === "/" ? "index.html" : requestPath.replace(/^\//, "");
  const safeFilePath = normalize(join(gameRootDir, relativePath));
  let responseBody: Buffer | string = "not found";
  let responseStatus = 404;
  if (safeFilePath.startsWith(gameRootDir) && existsSync(safeFilePath)) {
    responseBody = readFileSync(safeFilePath);
    responseStatus = 200;
  }
  responseMessage.writeHead(responseStatus, {
    "content-type": mimeByExtension[extname(safeFilePath)] || "application/octet-stream"
  });
  responseMessage.end(responseBody);
});

valeServer.listen(8080, () => {
  console.log("Sunspire Vale at http://localhost:8080");
});
