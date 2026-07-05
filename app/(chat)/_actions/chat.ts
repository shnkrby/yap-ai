"use server"

import { db } from "@/db"
import { chats, messages } from "@/db/schema"
import { eq, desc, asc } from "drizzle-orm"
import { auth } from "@/auth"

export async function getChats() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  
  return await db
    .select()
    .from(chats)
    .where(eq(chats.userId, session.user.id))
    .orderBy(desc(chats.updatedAt));
}

export async function createChat(title: string = "New Chat") {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const [newChat] = await db
    .insert(chats)
    .values({
      userId: session.user.id,
      title,
    })
    .returning();

  return newChat;
}

export async function getChatMessages(chatId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
  if (!chat || chat.userId !== session.user.id) {
    throw new Error("Chat not found or unauthorized");
  }

  return await db
    .select()
    .from(messages)
    .where(eq(messages.chatId, chatId))
    .orderBy(asc(messages.createdAt));
}

import { revalidatePath } from "next/cache";

export async function deleteChat(chatId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
  if (!chat || chat.userId !== session.user.id) {
    throw new Error("Chat not found or unauthorized");
  }

  await db.delete(chats).where(eq(chats.id, chatId));
  revalidatePath("/", "layout");
}
