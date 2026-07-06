"use client";

import { useState, useMemo, useEffect } from "react";
import { RefreshCw, Save, CheckCircle2, AlertCircle, Plus, Trash2, ChevronRight, ChevronDown, ExternalLink, Server } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { saveMCPConfig } from "../../_actions/mcp_config";
import { cn } from "@/lib/utils";

export default function MCPClient({ initialConfig }: { initialConfig: string }) {
  const [configText, setConfigText] = useState(initialConfig);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  
  const { data: session } = useSession();
  const hasGoogleSession = (session as any)?.provider === "google" && !!(session as any)?.accessToken;
  
  // UI State
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [expandedServers, setExpandedServers] = useState<Record<string, boolean>>({});
  const [connectionStatuses, setConnectionStatuses] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const res = await fetch('/api/mcp/status');
        const data = await res.json();
        if (data.statuses) setConnectionStatuses(data.statuses);
      } catch(e) {}
    };
    fetchStatuses();
    const interval = setInterval(fetchStatuses, 10000); // Check every 10s
    return () => clearInterval(interval);
  }, []);

  const parsedConfig = useMemo(() => {
    try {
      return JSON.parse(configText);
    } catch {
      return null;
    }
  }, [configText]);

  const KNOWN_TOOLS: Record<string, string[]> = {
    "local-gmail": ["search_threads","get_thread","list_drafts","create_draft","list_labels","create_label","label_message","label_thread","unlabel_message","unlabel_thread","get_message","list_messages","send_message","trash_message","untrash_message","delete_message","download_attachment","batch_modify_messages","batch_delete_messages","get_draft","update_draft","delete_draft","send_draft","get_label","update_label","delete_label","trash_thread","untrash_thread","delete_thread","create_filter","get_filter","list_filters","delete_filter"],
    figma: ["get_figma_data", "download_figma_images"],
    gmail: ["create_draft", "list_drafts", "get_thread", "search_threads", "label_thread", "unlabel_thread", "apply_sensitive_thread_label", "list_labels", "label_message", "unlabel_message", "apply_sensitive_message_label", "create_label"],
    relay: ["get_org_context", "analyze_task_performance", "get_members_and_tasks", "get_all_tasks", "get_all_duties", "get_all_events"],
    stitch: ["create_project", "get_project", "list_projects", "list_screens", "get_screen", "generate_screen_from_text", "edit_screens", "generate_variants", "upload_design_md", "create_design_system", "create_design_system_from_design_md", "update_design_system", "list_design_systems", "apply_design_system"]
  };

  const servers = useMemo(() => {
    if (!parsedConfig?.mcpServers) return [];
    return Object.entries(parsedConfig.mcpServers).map(([name, config]: [string, any]) => {
      const toolList = KNOWN_TOOLS[name] || ["custom_tool_1", "custom_tool_2"];
      return {
        name,
        config,
        disabled: !!config.disabled,
        toolsCount: toolList.length,
        tools: toolList
      };
    });
  }, [parsedConfig]);

  const toggleExpand = (name: string) => {
    setExpandedServers(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const handleSave = async (newConfigString: string = configText) => {
    setIsSaving(true);
    setSaveStatus("idle");
    setErrorMessage("");
    
    const result = await saveMCPConfig(newConfigString);
    
    if (result.success) {
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
      setConfigText(newConfigString);
    } else {
      setSaveStatus("error");
      setErrorMessage(result.error || "Failed to save configuration.");
    }
    
    setIsSaving(false);
  };

  const handleToggleServer = (name: string, currentlyDisabled: boolean) => {
    if (!parsedConfig) return;
    const newConfig = { ...parsedConfig };
    if (!newConfig.mcpServers) newConfig.mcpServers = {};
    
    newConfig.mcpServers[name] = {
      ...newConfig.mcpServers[name],
      disabled: !currentlyDisabled
    };
    
    const newConfigString = JSON.stringify(newConfig, null, 2);
    setConfigText(newConfigString);
    handleSave(newConfigString);
  };

  const handleDeleteServer = (name: string) => {
    if (!parsedConfig) return;
    const newConfig = { ...parsedConfig };
    if (newConfig.mcpServers && newConfig.mcpServers[name]) {
      delete newConfig.mcpServers[name];
    }
    
    const newConfigString = JSON.stringify(newConfig, null, 2);
    setConfigText(newConfigString);
    handleSave(newConfigString);
  };

  const handleUpdateAuth = (name: string, token: string) => {
    if (!parsedConfig) return;
    const newConfig = { ...parsedConfig };
    if (!newConfig.mcpServers) newConfig.mcpServers = {};
    if (!newConfig.mcpServers[name]) newConfig.mcpServers[name] = {};
    
    newConfig.mcpServers[name] = {
      ...newConfig.mcpServers[name],
      oauth: {
        ...newConfig.mcpServers[name].oauth,
        clientSecret: token
      }
    };
    
    const newConfigString = JSON.stringify(newConfig, null, 2);
    setConfigText(newConfigString);
    handleSave(newConfigString);
  };

  const handleManualSave = () => {
    handleSave(configText);
    setIsConfigModalOpen(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-1">Customizations</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Configure default behaviors, skills, and MCP servers.</p>
      </div>

      {/* Installed MCP Servers Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Installed MCP Servers</h3>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => setIsConfigModalOpen(true)} className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-md shadow-sky-500/20 border-0 h-8 rounded-lg text-xs font-medium transition-all">
            <Plus className="size-3 mr-1.5" /> Add Server
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="bg-white/50 hover:bg-white dark:bg-slate-900/50 dark:hover:bg-slate-800 border-slate-200/50 dark:border-slate-700 text-slate-700 dark:text-slate-300 h-8 rounded-lg text-xs backdrop-blur-sm transition-all shadow-sm">
            <RefreshCw className="size-3 mr-1.5" /> Refresh Status
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsConfigModalOpen(true)} className="bg-white/50 hover:bg-white dark:bg-slate-900/50 dark:hover:bg-slate-800 border-slate-200/50 dark:border-slate-700 text-slate-700 dark:text-slate-300 h-8 rounded-lg text-xs backdrop-blur-sm transition-all shadow-sm">
            Raw Config
          </Button>
        </div>
      </div>

      {/* Installed MCP Servers List */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden shadow-lg shadow-sky-500/5">
        {servers.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No MCP servers installed. Open config to add one.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {servers.map((server) => (
              <div key={server.name} className="group relative p-5 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
                      <Server className="size-5 text-sky-500 dark:text-sky-400" />
                    </div>
                    <button 
                      onClick={() => toggleExpand(server.name)}
                      className="flex flex-col items-start text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors capitalize">
                          {server.name}
                        </span>
                        <div className={cn(
                          "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border",
                          server.disabled ? "bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-500" 
                          : connectionStatuses[server.name] === "error" ? "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400"
                          : connectionStatuses[server.name] === "connected" ? "bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/20 text-green-600 dark:text-green-400"
                          : "bg-yellow-50 dark:bg-yellow-500/10 border-yellow-200 dark:border-yellow-500/20 text-yellow-600 dark:text-yellow-400"
                        )}>
                          <div className={cn(
                            "h-1.5 w-1.5 rounded-full", 
                            server.disabled ? "bg-slate-400" 
                            : connectionStatuses[server.name] === "error" ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"
                            : connectionStatuses[server.name] === "connected" ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"
                            : "bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.6)] animate-pulse"
                          )} />
                          {server.disabled ? "Disabled" : connectionStatuses[server.name] === "error" ? "Error" : connectionStatuses[server.name] === "connected" ? "Connected" : "Connecting..."}
                        </div>
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => handleDeleteServer(server.name)}
                      className="text-slate-400 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="size-4" />
                    </button>
                    <Switch 
                      checked={!server.disabled}
                      onCheckedChange={() => handleToggleServer(server.name, server.disabled)}
                      className="data-[state=checked]:bg-sky-500"
                    />
                  </div>
                </div>

                <div className="mt-2 pl-1">
                  <button 
                    onClick={() => toggleExpand(server.name)}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-400 transition-colors mb-2"
                  >
                    {expandedServers[server.name] ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}
                    {server.toolsCount} tools enabled
                  </button>
                  
                  {expandedServers[server.name] && (
                    <div className="ml-5 mt-3">
                      <div className="mb-4 space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          Authentication Token <span className="px-1.5 py-0.5 rounded-sm bg-amber-100 dark:bg-amber-900/30 text-[10px] text-amber-700 dark:text-amber-400 font-mono">Bearer</span>
                        </label>
                        <div className="flex gap-2 items-center">
                          <input 
                            type="password" 
                            placeholder="Enter OAuth token or API key..." 
                            className="flex-1 max-w-sm text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d0d0d] text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500"
                            defaultValue={server.config?.oauth?.clientSecret || ''}
                            onBlur={(e) => handleUpdateAuth(server.name, e.target.value)}
                          />
                          {server.name.toLowerCase() === "gmail" && !hasGoogleSession && (
                            <Button 
                              onClick={() => signIn("google")} 
                              size="sm" 
                              className="h-8 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs shadow-sm"
                            >
                              Sign in with Google
                            </Button>
                          )}
                          {server.name.toLowerCase() === "gmail" && hasGoogleSession && (
                            <span className="text-xs text-green-600 dark:text-green-500 flex items-center font-medium">
                              <CheckCircle2 className="size-3.5 mr-1" />
                              Authenticated with Google
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500">Changes are saved automatically when you click outside the input field.</p>
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Available Tools</p>
                        <div className="flex flex-wrap gap-2">
                          {server.tools.map((tool: string) => (
                            <span key={tool} className="inline-flex items-center rounded-md bg-sky-50 dark:bg-sky-500/10 px-2 py-1 text-[11px] font-mono font-medium text-sky-700 dark:text-sky-400 ring-1 ring-inset ring-sky-700/10 dark:ring-sky-400/20 transition-all hover:bg-sky-100 dark:hover:bg-sky-500/20">
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Raw Config Editor Modal */}
      <Dialog open={isConfigModalOpen} onOpenChange={setIsConfigModalOpen}>
        <DialogContent className="sm:max-w-4xl bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl border-slate-200/50 dark:border-slate-800/50 text-slate-900 dark:text-slate-200 shadow-[0_0_50px_-12px_rgba(0,0,0,0.2)] p-0 gap-0 overflow-hidden rounded-2xl">
          <DialogHeader className="px-6 py-4 border-b border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 flex flex-row items-center justify-between backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-500/10 border border-sky-100 dark:border-sky-500/20">
                <Server className="size-4 text-sky-500" />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">Raw Configuration</DialogTitle>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">mcp_config.json</p>
              </div>
            </div>
            <div className="flex items-center gap-3 pr-8">
              {saveStatus === "success" && <span className="text-xs text-green-600 dark:text-green-400 flex items-center bg-green-50 dark:bg-green-500/10 px-2 py-1 rounded-full"><CheckCircle2 className="size-3 mr-1" /> Saved successfully</span>}
              {saveStatus === "error" && <span className="text-xs text-red-600 dark:text-red-400 flex items-center bg-red-50 dark:bg-red-500/10 px-2 py-1 rounded-full"><AlertCircle className="size-3 mr-1" /> Error</span>}
              <Button size="sm" onClick={handleManualSave} disabled={isSaving} className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-md shadow-sky-500/20 border-0 h-9 rounded-lg px-4 text-xs font-medium transition-all">
                <Save className="size-3.5 mr-2" /> Save Configuration
              </Button>
            </div>
          </DialogHeader>
          <div className="h-[550px] relative bg-[#f8fafc] dark:bg-[#09090b]">
            <Textarea 
              value={configText}
              onChange={(e) => setConfigText(e.target.value)}
              className="w-full h-full font-mono text-[13px] p-6 resize-none border-0 focus-visible:ring-0 rounded-none bg-transparent text-slate-800 dark:text-slate-300 leading-relaxed outline-none shadow-inner"
              spellCheck={false}
              placeholder={`{\n  "mcpServers": {}\n}`}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
