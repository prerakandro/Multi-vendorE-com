import Link from "next/link";
import { Button, Card, Field } from "@/components/ui";

/** Auth screen (UI only in M1 — Supabase Auth wiring lands in Milestone 2). */
export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md py-8">
      <Card className="p-6">
        <h1 className="text-xl font-bold">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Welcome back to Marketplace.</p>
        <form className="mt-6 space-y-4">
          <Field label="Email"><input type="email" className="input" placeholder="you@example.com" /></Field>
          <Field label="Password"><input type="password" className="input" placeholder="••••••••" /></Field>
          <div className="flex justify-end"><Link href="/forgot-password" className="text-sm text-accent">Forgot password?</Link></div>
          <Button type="submit" className="w-full">Sign in</Button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">New here? <Link href="/register" className="font-medium text-accent">Create an account</Link></p>
      </Card>
    </div>
  );
}
