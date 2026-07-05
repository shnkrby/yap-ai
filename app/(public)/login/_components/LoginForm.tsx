"use client"

import Link from "next/link"
import { useActionState } from "react"
import { loginUser } from "../../_actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

export function LoginForm() {
  const [state, formAction, pending] = useActionState(
    async (prevState: any, formData: FormData) => {
      return await loginUser(formData);
    },
    null
  );

  return (
    <Card className="w-full border-slate-200/60 dark:border-slate-800/60 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl shadow-2xl shadow-sky-500/5">
      <CardHeader className="space-y-2 pb-6">
        <CardTitle className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white text-center">
          Welcome back
        </CardTitle>
        <CardDescription className="text-center text-slate-500 dark:text-slate-400 text-base">
          Enter your credentials to access your workspace
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-700 dark:text-slate-300 font-medium">Email Address</Label>
            <Input 
              id="email" 
              name="email" 
              type="email" 
              placeholder="name@example.com" 
              required 
              className="h-12 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 focus-visible:ring-sky-500 transition-all rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-slate-700 dark:text-slate-300 font-medium">Password</Label>
            </div>
            <Input 
              id="password" 
              name="password" 
              type="password" 
              placeholder="••••••••"
              required 
              className="h-12 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 focus-visible:ring-sky-500 transition-all rounded-xl"
            />
          </div>
          
          {state?.error && (
            <div className="p-3 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-950/50 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-900/50">
              {state.error}
            </div>
          )}

          <Button 
            className="w-full h-12 text-base font-medium rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-lg shadow-sky-500/25 transition-all hover:shadow-sky-500/40 hover:-translate-y-0.5 border-0" 
            type="submit" 
            disabled={pending}
          >
            {pending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Logging in...
              </>
            ) : "Log in"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center border-t border-slate-200/50 dark:border-slate-800/50 p-6">
        <p className="text-slate-600 dark:text-slate-400">
          Don't have an account?{' '}
          <Link href="/signup" className="text-sky-600 hover:text-sky-500 dark:text-sky-400 font-semibold hover:underline underline-offset-4 transition-colors">
            Sign up for free
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}
