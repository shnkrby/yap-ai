"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SettingsTabs() {
  const pathname = usePathname();

  return (
    <div className="flex space-x-1 border-b border-slate-200/50 dark:border-slate-800/50 pb-px mb-8">
      <Link 
        href="/settings/skills" 
        className={`px-4 py-2 font-medium text-sm transition-colors focus-visible:outline-none border-b-2 ${
          pathname === "/settings/skills" 
            ? "border-sky-500 text-sky-600 dark:text-sky-400 dark:border-sky-500" 
            : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700"
        }`}
      >
        Skills
      </Link>
      <Link 
        href="/settings/mcp" 
        className={`px-4 py-2 font-medium text-sm transition-colors focus-visible:outline-none border-b-2 ${
          pathname === "/settings/mcp" 
            ? "border-sky-500 text-sky-600 dark:text-sky-400 dark:border-sky-500" 
            : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700"
        }`}
      >
        MCP Connections
      </Link>
    </div>
  );
}
