"use server";

import { db } from "@/db";
import { skills } from "@/db/schema";
import { auth } from "@/auth";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function getSkills() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await db.select().from(skills).where(eq(skills.userId, session.user.id));
}

export async function createSkill(data: { name: string; description: string; systemPrompt: string; isActive: number }) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const newSkill = await db.insert(skills).values({
    userId: session.user.id,
    name: data.name,
    description: data.description,
    systemPrompt: data.systemPrompt,
    isActive: data.isActive,
  }).returning();

  revalidatePath("/settings/skills");
  return newSkill[0];
}

export async function updateSkill(id: string, data: { name: string; description: string; systemPrompt: string; isActive: number }) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const updated = await db
    .update(skills)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(skills.id, id), eq(skills.userId, session.user.id)))
    .returning();

  revalidatePath("/settings/skills");
  return updated[0];
}

export async function deleteSkill(id: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await db.delete(skills).where(and(eq(skills.id, id), eq(skills.userId, session.user.id)));
  
  revalidatePath("/settings/skills");
}

export async function toggleSkillActiveStatus(id: string, isActive: number) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await db
    .update(skills)
    .set({ isActive, updatedAt: new Date() })
    .where(and(eq(skills.id, id), eq(skills.userId, session.user.id)));
    
  revalidatePath("/settings/skills");
}
