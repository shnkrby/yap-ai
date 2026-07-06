import { Bot } from "lucide-react";
import Link from "next/link";
import { SignupForm } from "./_components/SignupForm";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white dark:bg-slate-950 p-4 relative overflow-hidden">
      {/* Ambient Gradients matching Landing Page */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-slate-950 overflow-hidden">
        <div className="absolute top-0 left-1/4 h-[500px] w-[500px] rounded-full bg-blue-300/20 dark:bg-blue-900/30 blur-[100px] mix-blend-multiply dark:mix-blend-lighten animate-pulse" style={{ animationDuration: '9s' }}></div>
        <div className="absolute bottom-0 right-1/4 h-[600px] w-[600px] rounded-full bg-sky-400/20 dark:bg-sky-900/20 blur-[120px] mix-blend-multiply dark:mix-blend-lighten animate-pulse" style={{ animationDuration: '11s', animationDelay: '1s' }}></div>
      </div>
      
      <Link href="/" className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 group">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 shadow-sm transition-transform group-hover:scale-110 overflow-hidden p-0.5">
          <img src="/icon.png" alt="YAP" className="h-full w-full object-contain rounded-md" />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">YAP</span>
      </Link>

      <div className="absolute top-6 right-6 md:top-8 md:right-8">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md relative z-10 my-16">
        <SignupForm />
      </div>
    </div>
  );
}
