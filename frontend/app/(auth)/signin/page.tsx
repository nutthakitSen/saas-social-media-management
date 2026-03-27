import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, ShieldCheck, Sparkles, Waves } from "lucide-react";

import { SigninForm } from "@/components/auth/signin-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getSafeRedirectTarget,
  resolveAuthEntryAction,
  serializeCookies,
} from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Access the protected area of the auth starter.",
};

const proofPoints = [
  "Start from a protected route flow instead of rebuilding auth from scratch.",
  "Keep session handling on the server with secure cookie flows.",
  "Use a BFF-friendly sign-in surface that is ready for auth-service wiring.",
];

type SignInPageProps = {
  searchParams: Promise<{
    redirectTo?: string;
  }>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const redirectTo = getSafeRedirectTarget(params.redirectTo);
  const cookieHeader = serializeCookies((await cookies()).getAll());
  const authEntryAction = await resolveAuthEntryAction(cookieHeader, redirectTo);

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
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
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
                <div className="hidden rounded-lg border border-border bg-muted px-4 py-2 text-xs font-medium text-muted-foreground md:block">
                  Starter Preview
                </div>
              </div>

              <div className="max-w-2xl space-y-6">
                <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                  <Sparkles className="size-3.5" />
                  Cookie auth flow
                </div>
                <div className="space-y-4">
                  <p className="max-w-xl text-sm font-medium text-muted-foreground">
                    Secure cookies. Clear boundaries. Protected routes.
                  </p>
                  <h1 className="max-w-3xl text-4xl leading-tight font-semibold text-balance text-foreground sm:text-5xl lg:text-6xl">
                    Sign in to the starter that already handles the auth path
                    for you.
                  </h1>
                  <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                    A refined entry point for teams that want a reusable
                    sign-in flow, secure session handling, and a protected app
                    shell without browser-side auth complexity.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {proofPoints.map((point) => (
                  <div
                    key={point}
                    className="rounded-2xl border border-border bg-background p-4 text-sm leading-6 text-muted-foreground"
                  >
                    {point}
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
                  Cookie-first auth, handled at the server edge of the app.
                </p>
                <p className="text-sm text-muted-foreground">
                  This sign-in flow is designed for a Next.js BFF layer, not
                  direct browser-to-auth-service calls.
                </p>
              </div>
            </div>
          </section>

          <section className="flex items-center justify-center">
            <Card className="w-full max-w-xl rounded-[2rem] border border-border py-0 shadow-sm">
              <CardHeader className="gap-3 border-b border-border px-6 pt-6 pb-5 sm:px-8 sm:pt-8">
                <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                  Secure sign-in
                </div>
                <CardTitle className="text-3xl font-semibold tracking-tight text-balance text-foreground">
                  Welcome back
                </CardTitle>
                <CardDescription className="max-w-md text-sm leading-6 text-muted-foreground">
                  Continue into the protected dashboard shell from one
                  authenticated session.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6 px-6 pt-6 pb-8 sm:px-8">
                <SigninForm redirectTo={redirectTo} />

                <div className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
                  <div>
                    <p className="font-semibold text-foreground">
                      New here or testing the starter?
                    </p>
                    <p className="mt-1 leading-6">
                      Create an account first, then keep sign-up and sign-in
                      behind the same BFF boundary for consistent cookie
                      handling.
                    </p>
                    <Link
                      className="mt-3 inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
                      href="/signup"
                    >
                      Go to sign up
                      <ArrowUpRight className="size-4" />
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </main>
  );
}
