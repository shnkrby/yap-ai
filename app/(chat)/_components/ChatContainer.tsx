"use client"

import { useChat } from "ai/react";
import { ChatBubble } from "./ChatBubble";
import { ChatInput } from "./ChatInput";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useRef, useState } from "react";
import { Message } from "ai";
import { Bot, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface ChatContainerProps {
  chatId: string;
  initialMessages: Message[];
}

export function ChatContainer({ chatId, initialMessages }: ChatContainerProps) {
  const router = useRouter();
  const { messages, input, handleInputChange, handleSubmit, isLoading, append, error } = useChat({
    api: "/api/chat",
    body: {
      chatId,
    },
    initialMessages,
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const [dismissedError, setDismissedError] = useState<string | null>(null);

  useEffect(() => {
    if (error) setDismissedError(null);
  }, [error]);

  const hasError = error && error.message !== dismissedError;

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
  }, [messages, error, dismissedError]);

  const isTyping = isLoading && messages[messages.length - 1]?.role === "user";

  return (
    <>
      <ScrollArea className="flex-1 min-h-0">
        <div className="mx-auto w-full max-w-4xl space-y-2 pt-20 pb-32 px-4">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} role={msg.role as any} content={msg.content} />
          ))}
          {messages.length === 0 && !hasError && (
            <p className="text-center text-slate-500 mt-20">This conversation is empty.</p>
          )}

          {hasError && (
            <Card className="border-red-200 bg-red-50/50 dark:border-red-900/50 dark:bg-red-950/20 max-w-lg mx-auto mt-8 animate-in fade-in zoom-in duration-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-red-600 dark:text-red-400 flex items-center gap-2 text-lg">
                  <AlertCircle size={20} />
                  Oops! Something went wrong
                </CardTitle>
                <CardDescription className="text-red-500/80 dark:text-red-300/80">
                  The AI encountered an error while processing your request.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-slate-700 dark:text-slate-300 max-h-40 overflow-y-auto scroll-blur">
                <p className="font-mono bg-white/50 dark:bg-black/20 p-2 rounded-md break-words whitespace-pre-wrap">
                  {error?.message || "Unknown error occurred"}
                </p>
              </CardContent>
              <CardFooter>
                <Button 
                  variant="outline" 
                  className="w-full border-red-200 text-red-600 hover:bg-red-100 hover:text-red-700 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/50"
                  onClick={() => setDismissedError(error?.message ?? null)}
                >
                  I understand
                </Button>
              </CardFooter>
            </Card>
          )}

          {isTyping && (
            <div className="flex w-full gap-4 p-4 md:p-6 justify-start">
              <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-lg bg-white border border-slate-200 shadow-sm overflow-hidden p-0.5">
                <img src="/icon.png" alt="YAP" className="h-full w-full object-contain rounded-md" />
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
