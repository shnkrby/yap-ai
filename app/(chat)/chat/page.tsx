import { ChatInput } from "../_components/ChatInput";
import { Bot } from "lucide-react";

export default function NewChatPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {/* Empty State Hero */}
        <div className="flex flex-col items-center gap-6 max-w-lg text-center animate-in fade-in zoom-in duration-700">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-sky-400/30 blur-2xl mix-blend-multiply dark:mix-blend-lighten" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-xl shadow-sky-500/20">
              <Bot size={40} />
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

      <div className="shrink-0">
        <ChatInput />
      </div>
    </div>
  );
}
