import { getChatMessages } from "../../_actions/chat";
import { ChatBubble } from "../../_components/ChatBubble";
import { ChatInput } from "../../_components/ChatInput";
import { ScrollArea } from "@/components/ui/scroll-area";
import { notFound } from "next/navigation";

export default async function ActiveChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let messages: any[] = [];

  try {
    messages = await getChatMessages(id);
  } catch (error) {
    notFound();
  }

  return (
    <div className="flex h-full flex-col">
      <ScrollArea className="flex-1">
        <div className="mx-auto w-full max-w-4xl space-y-2 py-6 px-4">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} role={msg.role as any} content={msg.content} />
          ))}
          {messages.length === 0 && (
            <p className="text-center text-slate-500 mt-20">This conversation is empty.</p>
          )}
        </div>
      </ScrollArea>

      <div className="shrink-0 bg-white dark:bg-slate-950">
        <ChatInput chatId={id} />
      </div>
    </div>
  );
}
