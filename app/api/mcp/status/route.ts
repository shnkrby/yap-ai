import { auth } from "@/auth";
import { getMCPConfig } from "@/app/(chat)/_actions/mcp_config";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    let mcpServers = {};
    try {
      const configString = await getMCPConfig();
      const config = JSON.parse(configString);
      if (config.mcpServers) {
        mcpServers = config.mcpServers;
      }
    } catch (e) {
      return Response.json({ statuses: {} });
    }

    const statuses: Record<string, "connected" | "error" | "disabled"> = {};

    for (const [serverName, serverConfig] of Object.entries(mcpServers)) {
      const serverConfigObj = serverConfig as any;
      if (serverConfigObj.disabled) {
        statuses[serverName] = "disabled";
        continue;
      }

      let transport: any;
      if (serverConfigObj.command) {
        const { command, args, env } = serverConfigObj;
        let finalCommand = command;
        if (process.platform === "win32" && command === "npx") {
          finalCommand = "npx.cmd";
        }
        const transportEnv = { ...process.env, ...(env || {}) };
        transport = new StdioClientTransport({ command: finalCommand, args: args || [], env: transportEnv });
      } else if (serverConfigObj.serverUrl) {
        const headers = serverConfigObj.headers || {};
        if (serverConfigObj.oauth?.clientSecret) {
          headers["Authorization"] = `Bearer ${serverConfigObj.oauth.clientSecret}`;
        }
        let sseUrl = serverConfigObj.serverUrl;
        if (sseUrl.endsWith("/sse")) {
          transport = new SSEClientTransport(new URL(sseUrl), { requestInit: { headers } });
        } else {
          transport = {
            onmessage: undefined as any,
            onclose: undefined as any,
            onerror: undefined as any,
            async start() {},
            async close() {},
            async send(message: any) {
              const res = await fetch(sseUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...headers },
                body: JSON.stringify(message)
              });
              if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
              const text = await res.text();
              if (text && this.onmessage) this.onmessage(JSON.parse(text));
            }
          };
        }
      } else {
        statuses[serverName] = "error";
        continue;
      }

      const client = new Client({ name: "yap-client", version: "1.0.0" }, { capabilities: {} });

      try {
        await Promise.race([
          client.connect(transport),
          new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 10000))
        ]);
        statuses[serverName] = "connected";
      } catch (error) {
        statuses[serverName] = "error";
      } finally {
        try { await client.close(); } catch(e) {}
      }
    }

    return Response.json({ statuses });
  } catch (error) {
    return new Response("Internal Server Error", { status: 500 });
  }
}
