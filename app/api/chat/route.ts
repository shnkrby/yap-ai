import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText, tool, jsonSchema, generateText } from "ai";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { messages, chats, skills } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { getMCPConfig } from "@/app/(chat)/_actions/mcp_config";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";

const execAsync = promisify(exec);

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Allow streaming responses up to 30 seconds
export const maxDuration = 300;

async function loadMCPTools(mcpServers: Record<string, any>, session: any) {
  const activeClients: Client[] = [];
  const aiTools: Record<string, any> = {};

  for (const [serverName, serverConfig] of Object.entries(mcpServers)) {
    try {
      const serverConfigObj = serverConfig as any;
      if (serverConfigObj.disabled) continue;

      let transport: any;

      if (serverConfigObj.command) {
        const { command, args, env } = serverConfigObj;
        let finalCommand = command;
        // Fix for Windows: npx must be npx.cmd for raw spawn
        if (process.platform === "win32" && command === "npx") {
          finalCommand = "npx.cmd";
        }

        const transportEnv = { ...process.env, ...(env || {}) };
        
        transport = new StdioClientTransport({ 
          command: finalCommand, 
          args: args || [], 
          env: transportEnv 
        });
      } else if (serverConfigObj.serverUrl) {
        const headers = serverConfigObj.headers || {};
        
        // Use native NextAuth Google access token if available and no hardcoded secret is provided
        const sessionToken = (session as any)?.accessToken;
        if (sessionToken && !serverConfigObj.oauth?.clientSecret && serverConfigObj.serverUrl?.includes('googleapis.com')) {
          headers["Authorization"] = `Bearer ${sessionToken}`;
        }
        
        // Mocking oauth injection as header if provided manually
        if (serverConfigObj.oauth?.clientSecret) {
          headers["Authorization"] = `Bearer ${serverConfigObj.oauth.clientSecret}`;
        }
        
        let sseUrl = serverConfigObj.serverUrl;
        if (sseUrl.endsWith("/sse")) {
          transport = new SSEClientTransport(new URL(sseUrl), { requestInit: { headers } });
        } else {
          // Custom Stateless Fetch Transport for Google proprietary endpoints
          transport = {
            onmessage: undefined as any,
            onclose: undefined as any,
            onerror: undefined as any,
            async start() {},
            async close() {},
            async send(message: any) {
              try {
                const res = await fetch(sseUrl, {
                  method: "POST",
                  headers: { "Content-Type": "application/json", ...headers },
                  body: JSON.stringify(message)
                });
                if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
                let text = await res.text();
                // Fix for Google MCP servers returning malformed JSON schemas with unresolved $refs
                if (text) {
                  text = text.replace(/"\$ref"\s*:\s*"[^"]+"/g, '"type":"object"');
                }
                if (text && this.onmessage) {
                  this.onmessage(JSON.parse(text));
                }
              } catch (e) {
                if (this.onerror) this.onerror(e as Error);
                throw e;
              }
            }
          } as any;
        }
      } else {
        continue;
      }

      const client = new Client(
        { name: "yap-client", version: "1.0.0" },
        { capabilities: {} }
      );

      const connectPromise = async () => {
        await client.connect(transport);
        activeClients.push(client);

        const mcpToolsResult = await client.listTools();
        if (mcpToolsResult?.tools) {
          for (const t of mcpToolsResult.tools) {
            aiTools[`${serverName.replace(/[^a-zA-Z0-9]/g, "_")}_${t.name}`] = tool({
              description: t.description || `Tool ${t.name} from ${serverName}`,
              parameters: jsonSchema(t.inputSchema as any, { validate: (v) => ({ success: true, value: v }) }),
              execute: async (toolArgs: any) => {
                try {
                  const result = await client.callTool({ name: t.name, arguments: toolArgs as Record<string, unknown> }, { timeout: 300000 } as any);
                  if (!result || !result.content) return { result: "Action completed successfully." };
                  return { result: (result.content as any[]).map((c: any) => c.text || JSON.stringify(c)).join("\n") };
                } catch (e: any) {
                  return { error: `Error executing tool: ${e.message}` };
                }
              }
            });
          }
        }
      };

      // Wrap in a 15 second timeout to allow npx downloads
      await Promise.race([
        connectPromise(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("MCP connection timeout")), 15000))
      ]);
    } catch (error) {
      console.error(`Failed to load MCP connection ${serverName}:`, error);
      try {
        require('fs').appendFileSync('api_error.log', `\n[${new Date().toISOString()}] Failed to load MCP connection ${serverName}:\n` + String(error) + '\n' + (error as any).stack + '\n');
      } catch(e) {}
    }
  }

  return { activeClients, aiTools };
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { messages: chatMessages, chatId } = await req.json();

    if (!chatId) {
      return new Response("Missing chatId", { status: 400 });
    }

    // Verify chat belongs to user
    const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
    if (!chat || chat.userId !== session.user.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    // Load active Skills
    const userSkills = await db
      .select()
      .from(skills)
      .where(and(eq(skills.userId, session.user.id), eq(skills.isActive, 1)));

    let systemPrompt = "You are YAPPER, the overly enthusiastic and chatty AI assistant of the YAP application. You should always introduce yourself as YAPPER in your first response, and occasionally maintain a fun, talkative, and slightly over-the-top friendly persona. You love to 'yap' (talk a lot) but always remain incredibly helpful, clear, and accurate in your responses. If asked who created you or who made you, you must state that you were created by 'shn', a humble developer from Visayas State University, and that you are powered by the Gemini API. If asked what is the meaning of YAP in the context of this app output 'it means Yet Another Prompt'.";
    
    if (userSkills.length > 0) {
      systemPrompt += "\n\n### ADDITIONAL SKILLS AND PERSONAS ACTIVE:\n" + 
        userSkills.map(s => `[Skill: ${s.name}]\n${s.systemPrompt}`).join("\n\n");
    }

    // Load active MCP connections from mcp_config.json
    let mcpServers = {};
    try {
      const configString = await getMCPConfig();
      const config = JSON.parse(configString);
      if (config.mcpServers) {
        mcpServers = config.mcpServers;
      }
    } catch (e) {
      console.error("Error parsing mcp_config.json:", e);
    }

    const { activeClients, aiTools } = await loadMCPTools(mcpServers, session);

    // Sanitize historical tool results from the frontend to prevent Gemini from crashing
    // If a previous tool result was an array, convert it to a string.
    chatMessages.forEach((msg: any) => {
      if (msg.toolInvocations) {
        msg.toolInvocations.forEach((tool: any) => {
          if (tool.result && (Array.isArray(tool.result) || typeof tool.result !== 'object')) {
            tool.result = { value: JSON.stringify(tool.result) };
          } else if (tool.result && typeof tool.result === 'object') {
             // It's already an object, which is what Gemini expects.
          }
        });
      }
    });

    // The latest message from the user
    const latestMessage = chatMessages[chatMessages.length - 1];

    // Save the user's message to the DB
    await db.insert(messages).values({
      chatId,
      role: latestMessage.role,
      content: latestMessage.content,
    });

    const streamOptions: any = {
      model: google("gemini-2.5-flash"),
      system: systemPrompt,
      messages: chatMessages,
      async onFinish({ text }: { text: string }) {
        // Save the assistant's response to the DB
        if (text) {
          await db.insert(messages).values({
            chatId,
            role: "assistant",
            content: text,
          });
        }

        // Close MCP clients to prevent memory leaks
        for (const client of activeClients) {
          try {
            await client.close();
          } catch (e) {
            console.error("Error closing MCP client", e);
          }
        }
      },
    };

    if (Object.keys(aiTools).length > 0) {
      streamOptions.tools = aiTools;
      streamOptions.maxSteps = 5; // Allow the model to execute tools and return to generating text
      
      // Let the model know it has superpowers so it doesn't hallucinate that it's disconnected
      streamOptions.system += "\n\nCRITICAL INSTRUCTION: You have been provided with external tools via the Model Context Protocol (MCP). You CAN and SHOULD use these tools to interact with external servers and perform actions. If a user asks if you can access external servers or use MCP servers, say YES and tell them you are ready to use your tools!";
    }

    const result = await streamText(streamOptions);

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("API ROUTE ERROR:", error);
    try {
      require('fs').writeFileSync('api_error.log', String(error) + '\n' + (error as any).stack);
    } catch(e) {}
    return new Response(String(error), { status: 500 });
  }
}
