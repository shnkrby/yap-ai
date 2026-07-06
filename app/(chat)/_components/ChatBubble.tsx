import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState, useEffect } from "react";

interface ChatBubbleProps {
  role: "user" | "assistant" | "system" | "tool";
  content: string;
}

export function ChatBubble({ role, content }: ChatBubbleProps) {
  const isUser = role === "user";
  const [displayedContent, setDisplayedContent] = useState(isUser ? content : "");

  useEffect(() => {
    if (isUser) {
      setDisplayedContent(content);
      return;
    }

    const intervalId = setInterval(() => {
      setDisplayedContent((prev) => {
        if (prev === content) {
          clearInterval(intervalId);
          return prev;
        }
        if (prev.length > content.length) {
          clearInterval(intervalId);
          return content;
        }
        
        const diff = content.length - prev.length;
        const charsToAdd = Math.max(1, Math.ceil(diff / 5)); 
        return content.slice(0, prev.length + charsToAdd);
      });
    }, 20);

    return () => clearInterval(intervalId);
  }, [content, isUser]);

  return (
    <div className={cn("flex w-full gap-4 p-4 md:p-6", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-lg bg-white border border-slate-200 shadow-sm overflow-hidden p-0.5">
          <img src="/icon.png" alt="YAP" className="h-full w-full object-contain rounded-md" />
        </div>
      )}
      <div
        className={cn(
          "relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-4 text-sm shadow-sm",
          isUser
            ? "bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sky-500/10 rounded-tr-sm"
            : "bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 text-slate-800 dark:text-slate-200 rounded-tl-sm"
        )}
      >
        {isUser ? (
          <div className="whitespace-pre-wrap leading-relaxed">{displayedContent}</div>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-a:text-sky-500 hover:prose-a:text-sky-600 break-words">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {displayedContent}
            </ReactMarkdown>
          </div>
        )}
      </div>
      {isUser && (
        <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-inner">
          <User size={18} />
        </div>
      )}
    </div>
  );
}
