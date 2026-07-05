import { getChatMessages } from "../../_actions/chat";
import { ChatContainer } from "../../_components/ChatContainer";
import { notFound } from "next/navigation";
import { Message } from "ai";

export default async function ActiveChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let messages: any[] = [];

  try {
    messages = await getChatMessages(id);
  } catch (error) {
    notFound();
  }

  // Ensure compatibility with AI SDK Message type
  const aiMessages: Message[] = messages.map((msg) => ({
    id: msg.id,
    role: msg.role as 'user' | 'assistant' | 'system' | 'data',
    content: msg.content
  }));

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <ChatContainer chatId={id} initialMessages={aiMessages} />
    </div>
  );
}
