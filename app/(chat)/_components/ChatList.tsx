"use client"

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MessageSquare, Trash2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { deleteChat } from "../_actions/chat";
import { SidebarMenuItem, SidebarMenuButton, SidebarMenuAction } from "@/components/ui/sidebar";
import { useTransition } from "react";

export function ChatList({ chats }: { chats: any[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = (e: React.MouseEvent, chatId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    startTransition(async () => {
      await deleteChat(chatId);
      if (pathname === `/chat/${chatId}`) {
        router.push("/chat");
      }
    });
  };

  if (chats.length === 0) {
    return (
      <p className="text-sm text-center text-slate-500 dark:text-slate-400 p-4 group-data-[collapsible=icon]:hidden">
        No chats yet. Start one!
      </p>
    );
  }

  return (
    <>
      {chats.map((chat) => {
        const isActive = pathname === `/chat/${chat.id}`;
        return (
          <SidebarMenuItem key={chat.id}>
            <SidebarMenuButton 
              isActive={isActive} 
              tooltip={chat.title} 
              render={<Link href={`/chat/${chat.id}`} />}
            >
              <MessageSquare />
              <span>{chat.title}</span>
            </SidebarMenuButton>
            <SidebarMenuAction 
              onClick={(e) => handleDelete(e, chat.id)}
              disabled={isPending}
              showOnHover
            >
              <Trash2 />
              <span className="sr-only">Delete</span>
            </SidebarMenuAction>
          </SidebarMenuItem>
        )
      })}
    </>
  );
}
