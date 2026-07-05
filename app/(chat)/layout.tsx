import { ChatSidebar } from "./_components/ChatSidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-slate-950">
        <ChatSidebar />

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col relative overflow-hidden">
          {/* Header */}
          <header className="absolute top-0 w-full flex h-14 items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 px-4 bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl z-20">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="-ml-2" />
              <span className="font-bold tracking-tight text-slate-900 dark:text-white md:hidden">YAP</span>
            </div>
            <ThemeToggle />
          </header>

          {/* Page Content */}
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
