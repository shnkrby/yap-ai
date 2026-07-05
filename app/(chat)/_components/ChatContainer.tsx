"use client"

import { useChat } from "ai/react";
import { ChatBubble } from "./ChatBubble";
import { ChatInput } from "./ChatInput";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useRef } from "react";
import { Message } from "ai";
import { Bot } from "lucide-react";

interface ChatContainerProps {
  chatId: string;
  initialMessages: Message[];
}

export function ChatContainer({ chatId, initialMessages }: ChatContainerProps) {
  const { messages, input, handleInputChange, handleSubmit, isLoading, append } = useChat({
    api: "/api/chat",
    body: {
      chatId,
    },
    initialMessages,
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initialPrompt = sessionStorage.getItem(`initial_prompt_${chatId}`);
    if (initialPrompt) {
      sessionStorage.removeItem(`initial_prompt_${chatId}`);
      append({ role: 'user', content: initialPrompt });
    }
  }, [chatId, append]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const isTyping = isLoading && messages[messages.length - 1]?.role === "user";

  return (
    <>
      <ScrollArea className="flex-1 min-h-0">
        <div className="mx-auto w-full max-w-4xl space-y-2 pt-20 pb-32 px-4">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} role={msg.role as any} content={msg.content} />
          ))}
          {messages.length === 0 && (
            <p className="text-center text-slate-500 mt-20">This conversation is empty.</p>
          )}
          {isTyping && (
            <div className="flex w-full gap-4 p-4 md:p-6 justify-start">
              <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-lg bg-sky-500 text-white shadow-md shadow-sky-500/20">
                <Bot size={20} />
              </div>
              <div className="relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-4 text-sm shadow-sm bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 rounded-tl-sm flex items-center gap-1.5 h-[52px]">
                <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.3s]" />
                <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.15s]" />
                <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" />
              </div>
            </div>
          )}
          <div ref={scrollRef} className="h-4" />
        </div>
      </ScrollArea>

      <div className="absolute bottom-0 w-full bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl border-t border-slate-200/50 dark:border-slate-800/50 z-10">
        <ChatInput 
          input={input} 
          handleInputChange={handleInputChange} 
          handleSubmit={handleSubmit} 
          isLoading={isLoading} 
        />
      </div>
    </>
  );
}
