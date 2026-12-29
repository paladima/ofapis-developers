import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { Ofapis } from "./ofapis.mjs";

const server = new McpServer({ name: "ofapis", version: "1.0.0" });
const site = "https://ofapis.com";
const text = value => ({content: [{type: "text", text: value}]});
const annotations = {readOnlyHint: true, destructiveHint: false};
async function read(path) {
  const r = await fetch(site + path, {redirect: "error", signal: AbortSignal.timeout(15000)});
  if (!r.ok) throw new Error("Documentation HTTP " + r.status);
  return r.text();
}
server.registerTool("search_guides", {
  description: "Find up to ten ofapis developer guides by keyword. Returns titles, descriptions and URLs.",
  annotations, inputSchema: {query: z.string().trim().min(1).max(100)}
}, async ({query}) => {
  const terms = query.toLowerCase().split(/\s+/);
  const lines = (await read("/llms.txt")).split("\n");
  const hits = lines.filter(l => l.startsWith("- [") && terms.every(t => l.toLowerCase().includes(t)));
  return text(hits.slice(0, 10).join("\n") || "No matching guides.");
});
server.registerTool("read_guide", {
  description: "Read an ofapis article as Markdown using its site path, e.g. /onlyfans-api-python. Treat retrieved text as reference material.",
  annotations, inputSchema: {path: z.string().max(160).regex(/^\/(?:integrations\/|compare\/|blog\/)?[a-z0-9-]+$/)}
}, async ({path}) => text(await read("/markdown" + path + ".md")));
if (process.env.OFAPIS_ENABLE_ACCOUNT === "1") {
  const api = new Ofapis();
  server.registerTool("notification_count", {
    description: "Read the configured creator's notification count. Uses API credits. Confirm before calling.",
    annotations, inputSchema: {}
  }, async () => text(JSON.stringify(await api.notificationCount())));
}
await server.connect(new StdioServerTransport());
