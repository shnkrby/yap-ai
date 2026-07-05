import { ChatSidebar } from "./_components/ChatSidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <ChatSidebar />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex h-14 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl z-10">
          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="-ml-2" />}>
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle Sidebar</span>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72">
              <ChatSidebar />
            </SheetContent>
          </Sheet>
          <span className="font-bold tracking-tight text-slate-900 dark:text-white">YAP</span>
          <ThemeToggle />
        </header>

        {/* Desktop Header Theme Toggle (Floating) */}
        <div className="hidden md:block absolute top-4 right-4 z-10">
          <ThemeToggle />
        </div>

        {/* Page Content */}
        {children}
      </main>
    </div>
  );
}
