"use client"

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ChatInputProps {
  input: string;
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
}

export function ChatInput({ input, handleInputChange, handleSubmit, isLoading }: ChatInputProps) {
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      // We manually construct an event for handleSubmit
      const formEvent = new Event('submit', { bubbles: true, cancelable: true }) as unknown as React.FormEvent<HTMLFormElement>;
      handleSubmit(formEvent);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-2 sm:px-6 md:py-6 relative">
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-white via-white to-transparent dark:from-slate-950 dark:via-slate-950 pointer-events-none" />
      
      <form
        onSubmit={handleSubmit}
        className="relative flex items-end gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-2 shadow-xl shadow-sky-500/5 backdrop-blur-xl focus-within:ring-2 focus-within:ring-sky-500/50 transition-all"
      >
        <Textarea
          value={input}
          onChange={handleInputChange}
          onKeyDown={onKeyDown}
          placeholder="Ask YAP anything..."
          className="min-h-[52px] w-full resize-none border-0 bg-transparent px-4 py-3.5 text-sm focus-visible:ring-0 text-slate-900 dark:text-slate-100 placeholder:text-slate-500"
          rows={1}
        />
        <Button
          type="submit"
          disabled={!(input || "").trim() || isLoading}
          size="icon"
          className="mb-1 mr-1 h-10 w-10 shrink-0 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-md transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
        >
          <Sparkles className="h-5 w-5" />
          <span className="sr-only">Send message</span>
        </Button>
      </form>
      <div className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
        YAP can make mistakes. Consider verifying important information.
      </div>
    </div>
  );
}
