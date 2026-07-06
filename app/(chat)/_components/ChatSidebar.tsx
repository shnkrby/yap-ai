import Link from "next/link";
import { getChats } from "../_actions/chat";
import { Button, buttonVariants } from "@/components/ui/button";
import { PlusCircle, MessageSquare, Settings, LogOut, Bot } from "lucide-react";
import { auth } from "@/auth";
import { logoutUser } from "@/app/(public)/_actions/auth";
import { ChatList } from "./ChatList";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel
} from "@/components/ui/sidebar";

export async function ChatSidebar() {
  const session = await auth();
  const chats = await getChats().catch(() => []); // Fallback to empty array on error

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="hover:bg-transparent">
              <div className="flex aspect-square size-8 min-w-8 min-h-8 shrink-0 items-center justify-center rounded-lg bg-white border-2 border-white shadow-sm overflow-hidden p-0.5">
                <img src="/icon.png" alt="YAP" className="size-full object-contain rounded-md" />
              </div>
              <span className="font-bold tracking-tight text-sidebar-foreground text-xl">YAP</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton 
                size="default" 
                className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-md shadow-sky-500/20 rounded-xl transition-all hover:-translate-y-0.5 border-0 hover:text-white"
                render={<Link href="/chat" />}
              >
                <PlusCircle className="size-4" />
                <span>New Chat</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            
            <SidebarMenuItem>
              <SidebarMenuButton 
                size="default" 
                className="mt-2 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                render={<Link href="/settings/skills" />}
              >
                <Settings className="size-4" />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Recent Chats</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <ChatList chats={chats} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              size="lg" 
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground cursor-default hover:bg-transparent active:bg-transparent"
              render={<div />}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white font-bold shadow-md text-xs">
                {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-medium text-sidebar-foreground">
                  {session?.user?.name}
                </span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                  {session?.user?.email}
                </span>
              </div>
              <form action={logoutUser} className="group-data-[collapsible=icon]:hidden">
                <button type="submit" className="text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10 p-1.5 rounded-md transition-colors">
                  <LogOut className="size-4" />
                </button>
              </form>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
