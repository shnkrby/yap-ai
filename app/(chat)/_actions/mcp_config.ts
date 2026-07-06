"use server";

import { db } from "@/db";
import { mcpConfigs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";

const DEFAULT_CONFIG = {
  mcpServers: {}
};

export async function getMCPConfig() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return JSON.stringify(DEFAULT_CONFIG, null, 2);
    }

    const [config] = await db
      .select()
      .from(mcpConfigs)
      .where(eq(mcpConfigs.userId, session.user.id))
      .limit(1);

    if (config) {
      return config.configContent;
    } else {
      return JSON.stringify(DEFAULT_CONFIG, null, 2);
    }
  } catch (error) {
    console.error("Error reading MCP config from DB:", error);
    return JSON.stringify(DEFAULT_CONFIG, null, 2);
  }
}

export async function saveMCPConfig(configString: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    // Validate that it's valid JSON before saving
    JSON.parse(configString);
    
    // Upsert the configuration string
    const existing = await db.select().from(mcpConfigs).where(eq(mcpConfigs.userId, session.user.id)).limit(1);
    
    if (existing.length > 0) {
      await db.update(mcpConfigs).set({
        configContent: configString,
        updatedAt: new Date()
      }).where(eq(mcpConfigs.userId, session.user.id));
    } else {
      await db.insert(mcpConfigs).values({
        userId: session.user.id,
        configContent: configString
      });
    }

    return { success: true };
  } catch (error: any) {
    console.error("Error saving MCP config to DB:", error);
    return { success: false, error: error.message };
  }
}
