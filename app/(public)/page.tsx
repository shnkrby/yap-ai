import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Bot, Sparkles, Zap, Shield, ArrowRight } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 font-sans selection:bg-sky-200 dark:selection:bg-sky-900">
      
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl transition-all">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 shadow-sm overflow-hidden p-0.5">
              <img src="/icon.png" alt="YAP" className="h-full w-full object-contain rounded-md" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">YAP</span>
          </div>
          <nav className="flex items-center gap-2 sm:gap-4">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" className="hidden sm:inline-flex text-slate-600 hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-400 transition-colors">
                Log in
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-sky-500 hover:bg-sky-600 text-white shadow-lg shadow-sky-500/25 transition-all hover:scale-105 active:scale-95 rounded-full px-6">
                Get Started
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-24 lg:py-32 flex items-center justify-center min-h-[80vh]">
          {/* Background Ambient Gradients */}
          <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-slate-950 overflow-hidden">
            <div className="absolute top-0 right-1/4 h-[500px] w-[500px] rounded-full bg-sky-400/20 dark:bg-sky-900/30 blur-[100px] mix-blend-multiply dark:mix-blend-lighten animate-pulse" style={{ animationDuration: '8s' }}></div>
            <div className="absolute bottom-0 left-1/4 h-[600px] w-[600px] rounded-full bg-blue-300/20 dark:bg-blue-900/20 blur-[120px] mix-blend-multiply dark:mix-blend-lighten animate-pulse" style={{ animationDuration: '10s', animationDelay: '1s' }}></div>
          </div>
          
          <div className="container mx-auto px-4 md:px-6 text-center relative z-10">
            <div className="mx-auto max-w-4xl space-y-8 flex flex-col items-center">
              
              <div className="inline-flex items-center rounded-full border border-sky-200 dark:border-sky-800/60 bg-sky-50/80 dark:bg-sky-900/20 px-4 py-1.5 text-sm font-medium text-sky-700 dark:text-sky-300 backdrop-blur-md shadow-sm transition-transform hover:scale-105 cursor-default">
                <Sparkles size={16} className="mr-2 text-sky-500" />
                Introducing Yet Another Prompter
              </div>
              
              <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
                The Next Generation <br className="hidden sm:block"/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600 dark:from-sky-300 dark:via-blue-400 dark:to-indigo-500 drop-shadow-sm">
                  AI Workspace
                </span>
              </h1>
              
              <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-slate-400 md:text-xl lg:text-2xl leading-relaxed font-light">
                Experience seamless intelligence with dynamic <strong className="font-semibold text-slate-800 dark:text-slate-200">Model Context Protocol</strong>, customizable skills, and persistent memory. Elevate your workflow instantly.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8 w-full sm:w-auto">
                <Link href="/signup" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full h-14 px-8 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-xl shadow-sky-500/25 transition-all hover:shadow-sky-500/40 hover:-translate-y-1 text-lg font-medium border-0">
                    Start Chatting Free <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/login" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full h-14 px-8 rounded-full border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-all text-lg font-medium bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm">
                    Login to Account
                  </Button>
                </Link>
              </div>

            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-slate-50/50 dark:bg-slate-900/20 border-t border-slate-200/50 dark:border-slate-800/50">
          <div className="container mx-auto px-4 md:px-6">
            <div className="mb-16 text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl text-slate-900 dark:text-white mb-4">
                Powered by Advanced Tech
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400">Everything you need to build, create, and explore with AI in a beautifully crafted interface.</p>
            </div>
            
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
              {[
                {
                  icon: <Zap className="h-6 w-6 text-sky-500 dark:text-sky-400" />,
                  title: "Lightning Fast Interactions",
                  description: "Powered by Gemini API and Drizzle ORM on the backend for ultra-low latency responses and seamless state syncing."
                },
                {
                  icon: <Shield className="h-6 w-6 text-blue-500 dark:text-blue-400" />,
                  title: "Local & Secure",
                  description: "Custom SQLite-backed authentication means you own your data entirely. No third parties, no external tracking."
                },
                {
                  icon: <Bot className="h-6 w-6 text-indigo-500 dark:text-indigo-400" />,
                  title: "MCP & Skills Support",
                  description: "Extend your chatbot dynamically using the Model Context Protocol and craft highly specialized custom system prompts."
                }
              ].map((feature, i) => (
                <div key={i} className="group relative overflow-hidden rounded-3xl border border-slate-200/60 dark:border-slate-800/60 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md p-8 shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-sky-500/5 hover:-translate-y-1 hover:border-sky-200 dark:hover:border-sky-800/80">
                  <div className="absolute inset-0 bg-gradient-to-br from-sky-50/50 to-transparent dark:from-sky-900/10 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative z-10">
                    <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 dark:bg-sky-900/30 shadow-inner">
                      {feature.icon}
                    </div>
                    <h3 className="mb-3 text-xl font-bold text-slate-900 dark:text-white">{feature.title}</h3>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-10">
        <div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-white border border-slate-200 overflow-hidden p-0.5">
              <img src="/icon.png" alt="YAP" className="h-full w-full object-contain rounded-sm" />
            </div>
            <span className="font-bold tracking-tight">YAP AI</span>
            <span className="text-slate-500 font-normal ml-2">© {new Date().getFullYear()}</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            Designed with Next.js, shadcn/ui & Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}
