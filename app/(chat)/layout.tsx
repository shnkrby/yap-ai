import { ChatSidebar } from "./_components/ChatSidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-slate-950">
        <ChatSidebar />

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col relative overflow-hidden bg-transparent z-0">
          {/* Ambient Gradients matching Landing Page */}
          <div className="absolute inset-0 -z-10 h-full w-full pointer-events-none overflow-hidden">
            <div className="absolute top-0 right-1/4 h-[500px] w-[500px] rounded-full bg-sky-400/10 dark:bg-sky-900/20 blur-[100px] mix-blend-multiply dark:mix-blend-lighten animate-pulse" style={{ animationDuration: '8s' }}></div>
            <div className="absolute bottom-0 left-1/4 h-[600px] w-[600px] rounded-full bg-blue-300/10 dark:bg-blue-900/10 blur-[120px] mix-blend-multiply dark:mix-blend-lighten animate-pulse" style={{ animationDuration: '10s', animationDelay: '1s' }}></div>
          </div>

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
