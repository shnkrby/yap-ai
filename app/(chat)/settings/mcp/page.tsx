import { getMCPConfig } from "../../_actions/mcp_config";
import MCPClient from "./MCPClient";

export default async function MCPPage() {
  const configContent = await getMCPConfig();
  
  return (
    <div className="flex flex-col gap-6 h-full pb-8">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Model Context Protocol (MCP)</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Connect external tools and APIs dynamically using MCP. YAP will be able to invoke these tools during conversations. Edit the JSON configuration below to manage your MCP servers.
        </p>
      </div>

      <MCPClient initialConfig={configContent} />
    </div>
  );
}
