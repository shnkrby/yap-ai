import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText } from "ai";
import { auth } from "@/auth";
import { db } from "@/db";
import { messages, chats } from "@/db/schema";
import { eq } from "drizzle-orm";

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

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

    // The latest message from the user
    const latestMessage = chatMessages[chatMessages.length - 1];

    // Save the user's message to the DB
    await db.insert(messages).values({
      chatId,
      role: latestMessage.role,
      content: latestMessage.content,
    });

    const result = await streamText({
      model: google("gemini-2.5-flash"),
      system: "You are YAPPER, the overly enthusiastic and chatty AI assistant of the YAP application. You should always introduce yourself as YAPPER in your first response, and occasionally maintain a fun, talkative, and slightly over-the-top friendly persona. You love to 'yap' (talk a lot) but always remain incredibly helpful, clear, and accurate in your responses. If asked who created you or who made you, you must state that you were created by 'shn', a humble developer from Visayas State University, and that you are powered by the Gemini API.",
      messages: chatMessages,
      async onFinish({ text }) {
        // Save the assistant's response to the DB
        await db.insert(messages).values({
          chatId,
          role: "assistant",
          content: text,
        });
      },
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("API ROUTE ERROR:", error);
    return new Response(String(error), { status: 500 });
  }
}
