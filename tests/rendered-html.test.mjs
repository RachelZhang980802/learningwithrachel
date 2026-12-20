import assert from "node:assert/strict";
import test from "node:test";

import { existsSync } from "node:fs";

test("renders the current website title and icon", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  if (process.env.READING_PREVIEW === "5175" || !existsSync(workerUrl)) {
    const response = await fetch("http://127.0.0.1:5175/");
    return check(response);
  }
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  await check(response);
});

async function check(response) {
  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^text\/html\b/i,
  );
  const html = await response.text();
  assert.match(html, /<title[^>]*>Learning with Rachel<\/title>/i);
  assert.match(html, /<link[^>]*href="\/favicon\.svg\?v=20261102-cat3"/i);
  assert.doesNotMatch(html, /<meta[^>]*name="codex-preview"/i);
}
