import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { Ofapis } from "./ofapis.mjs";

test("scoped reads, errors, no redirects", async t => {
  assert.throws(() => new Ofapis("../", "mock"));
  const api = new Ofapis("42", "mock");
  const stub = t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(opts.redirect, "manual");
    assert.equal(opts.headers.Authorization, "Bearer mock");
    return Response.json({data: url.split("/accounts/42/")[1]});
  });
  for (const [fn, path] of Object.entries({profile:"me", notificationCount:"notifications/count", lists:"lists", subscribers:"subscribers",following:"following"}))
    assert.equal(await api[fn](), path);
  stub.mock.mockImplementation(async () => new Response("private", {status:429}));
  await assert.rejects(api.profile(), {status:429,message:"ofapis HTTP 429"});
});
test("MCP stdio discovery, input validation and optional live documentation", async () => {
  const client = new Client({name:"smoke",version:"1.0.0"});
  try {
    await client.connect(new StdioClientTransport({command:process.execPath,args:["mcp.mjs"],env:{OFAPIS_ENABLE_ACCOUNT:"0"}}));
    assert.deepEqual((await client.listTools()).tools.map(t=>t.name).sort(),["read_guide","search_guides"]);
    const call = (name,args) => client.callTool({name, arguments:args});
    assert.equal((await call("read_guide",{path:"/../admin"})).isError,true);
    if (process.env.TEST_LIVE) {
      assert.match((await call("search_guides",{query:"python"})).content[0].text,/onlyfans-api-python/);
      assert.match((await call("read_guide",{path:"/integrations/chatgpt"})).content[0].text,/^Source: https:\/\/ofapis.com/);
    }
  } finally { await client.close(); }
});
