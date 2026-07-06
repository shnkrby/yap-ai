import Link from "next/link";
import { headers } from "next/headers";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SettingsTabs } from "./_components/SettingsTabs";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Top Navigation */}
      <div className="pt-20 px-8 max-w-5xl mx-auto w-full flex-1 flex flex-col min-h-0">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-6 shrink-0">Settings</h1>
        
        <div className="shrink-0">
          <SettingsTabs />
        </div>
        
        <div className="flex-1 overflow-y-auto pb-20 mt-6 -mx-4 px-4 scroll-blur">
          {children}
        </div>
      </div>
    </div>
  );
}
