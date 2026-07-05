import Link from "next/link";
import { getChats } from "../_actions/chat";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PlusCircle, MessageSquare, Settings, LogOut, Bot } from "lucide-react";
import { auth, signOut } from "@/auth";

export async function ChatSidebar() {
  const session = await auth();
  const chats = await getChats().catch(() => []); // Fallback to empty array on error

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500 text-white shadow-md shadow-sky-500/20">
          <Bot size={20} />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">YAP</span>
      </div>

      {/* New Chat Button */}
      <div className="p-4 pb-2">
        <Link href="/chat">
          <Button className="w-full justify-start gap-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-md shadow-sky-500/20 rounded-xl transition-all hover:-translate-y-0.5 border-0">
            <PlusCircle className="h-4 w-4" />
            New Chat
          </Button>
        </Link>
      </div>

      {/* Chat History */}
      <ScrollArea className="flex-1 px-2">
        <div className="space-y-1 p-2">
          {chats.length === 0 ? (
            <p className="text-sm text-center text-slate-500 dark:text-slate-400 p-4">
              No chats yet. Start one!
            </p>
          ) : (
            chats.map((chat) => (
              <Link key={chat.id} href={`/chat/${chat.id}`}>
                <Button variant="ghost" className="w-full justify-start gap-2 font-normal text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-900/20 hover:text-sky-700 dark:hover:text-sky-300 rounded-lg h-10 truncate px-3">
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span className="truncate">{chat.title}</span>
                </Button>
              </Link>
            ))
          )}
        </div>
      </ScrollArea>

      {/* User Area */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white font-bold shadow-md">
            {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
              {session?.user?.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {session?.user?.email}
            </p>
          </div>
          <form
            action={async () => {
              "use server"
              await signOut();
            }}
          >
            <Button variant="ghost" size="icon" className="text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
              <LogOut className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
