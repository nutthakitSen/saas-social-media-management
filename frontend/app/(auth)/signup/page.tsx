import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck, Sparkles, Waves } from "lucide-react";

import { SignupForm } from "@/components/auth/signup-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  resolveAuthEntryAction,
  serializeCookies,
} from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create an account for the auth starter.",
};

const highlights = [
  "Create a starter account for testing protected routes and session flow.",
  "Keep sign-up and sign-in aligned with the same BFF-ready auth approach.",
  "Start with a calm, consistent interface that matches the rest of the starter.",
];

export default async function SignupPage() {
  const cookieHeader = serializeCookies((await cookies()).getAll());
  const authEntryAction = await resolveAuthEntryAction(
    cookieHeader,
    "/dashboard",
  );

  if (authEntryAction.type !== "allow") {
    redirect(authEntryAction.location);
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.05)_1px,transparent_1px)] bg-[size:72px_72px] opacity-40"
      />
      <div
        aria-hidden="true"
        className="absolute top-16 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-muted blur-3xl"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-6 py-10 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="flex flex-col justify-between rounded-[2rem] border border-border bg-card p-6 shadow-sm md:p-8 lg:min-h-[720px]">
            <div className="space-y-10">
              <div className="flex items-center justify-between gap-4">
                <Link
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
                  href="/"
                >
                  <Waves className="size-4" />
                  Auth Starter
                </Link>
                <Link
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted px-4 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
                  href="/signin"
                >
                  <ArrowLeft className="size-4" />
                  Back to sign in
                </Link>
              </div>

              <div className="max-w-2xl space-y-6">
                <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                  <Sparkles className="size-3.5" />
                  Starter account setup
                </div>
                <div className="space-y-4">
                  <p className="max-w-xl text-sm font-medium text-muted-foreground">
                    Start with the auth foundation, not setup chaos.
                  </p>
                  <h1 className="max-w-3xl text-4xl leading-tight font-semibold text-balance text-foreground sm:text-5xl lg:text-6xl">
                    Create an account for the starter that proves the full
                    sign-up path cleanly.
                  </h1>
                  <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                    Set up an account in the same polished environment as the
                    rest of the starter, then continue into the protected
                    dashboard shell.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {highlights.map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-border bg-background p-4 text-sm leading-6 text-muted-foreground"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 flex items-center gap-3 rounded-2xl border border-border bg-muted/60 p-4">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Sign-up should stay aligned with the sign-in and dashboard
                  experience.
                </p>
                <p className="text-sm text-muted-foreground">
                  This page is styled to match the current frontend direction
                  and can later connect to the same auth service boundary.
                </p>
              </div>
            </div>
          </section>

          <section className="flex items-center justify-center">
            <Card className="w-full max-w-xl rounded-[2rem] border border-border py-0 shadow-sm">
              <CardHeader className="gap-3 border-b border-border px-6 pt-6 pb-5 sm:px-8 sm:pt-8">
                <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                  Create account
                </div>
                <CardTitle className="text-3xl font-semibold tracking-tight text-balance text-foreground">
                  Start the protected flow
                </CardTitle>
                <CardDescription className="max-w-md text-sm leading-6 text-muted-foreground">
                  Set up your account details, then continue into a
                  consistent protected-route experience.
                </CardDescription>
              </CardHeader>
              <CardContent className="px-6 pt-6 pb-8 sm:px-8">
                <SignupForm />
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </main>
  );
}
