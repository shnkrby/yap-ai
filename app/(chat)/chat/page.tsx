"use client"

import { useState } from "react";
import { ChatInput } from "../_components/ChatInput";
import { Bot } from "lucide-react";
import { createChat } from "../_actions/chat";
import { useRouter } from "next/navigation";

export default function NewChatPage() {
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();
  const [input, setInput] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;
    
    setIsPending(true);
    try {
      // Create chat with a title based on the first prompt
      const newChat = await createChat(input);
      
      // Store the prompt temporarily to trigger it on the next page
      sessionStorage.setItem(`initial_prompt_${newChat.id}`, input);
      
      router.push(`/chat/${newChat.id}`);
    } catch (error) {
      console.error(error);
      setIsPending(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {/* Empty State Hero */}
        <div className="flex flex-col items-center gap-6 max-w-lg text-center animate-in fade-in zoom-in duration-700">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-sky-400/30 blur-2xl mix-blend-multiply dark:mix-blend-lighten" />
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden p-1">
              <img src="/icon.png" alt="YAP" className="h-full w-full object-contain rounded-xl" />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              How can I help you today?
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-lg">
              Type a prompt below to start a new conversation.
            </p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 w-full bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl border-t border-slate-200/50 dark:border-slate-800/50 z-10">
        <ChatInput 
          input={input} 
          handleInputChange={handleInputChange} 
          handleSubmit={handleSubmit} 
          isLoading={isPending} 
        />
      </div>
    </div>
  );
}
