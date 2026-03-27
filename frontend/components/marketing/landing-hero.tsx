import Link from "next/link";
import {
  ArrowRight,
  CalendarRange,
  CheckCheck,
  Sparkles,
  Waves,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const metrics = [
  { value: "3", label: "core auth flows included out of the box" },
  { value: "6", label: "BFF auth routes ready to wire into the backend" },
  { value: "1", label: "protected dashboard shell for access checks" },
];

const authChecks = [
  { team: "Sign in flow", status: "Ready", time: "2m ago" },
  { team: "Session refresh", status: "Protected", time: "11m ago" },
  { team: "Route gating", status: "Active", time: "23m ago" },
];

export function LandingHero() {
  return (
    <section className="mx-auto flex min-h-screen w-full max-w-7xl items-center px-6 py-8 lg:px-10">
      <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm md:p-8 lg:p-10">
          <div className="flex items-center justify-between gap-4">
            <Link
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted"
              href="/"
            >
              <Waves className="size-4 text-primary" />
              Auth Starter
            </Link>
            <Button asChild className="px-5">
              <Link href="/signin">Sign in</Link>
            </Button>
          </div>

          <div className="mt-14 max-w-2xl space-y-8">
            <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
              <Sparkles className="size-3.5" />
              Cookie auth starter
            </div>

            <div className="space-y-5">
              <p className="text-sm font-semibold text-muted-foreground">
                Authentication foundation with fewer moving parts
              </p>
              <h1 className="max-w-4xl text-5xl leading-[0.95] font-semibold text-balance text-foreground sm:text-6xl lg:text-7xl">
                Start from a secure sign-in flow and a protected route system
                your app can trust.
              </h1>
              <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                A reusable frontend starter for sign-in, sign-up, cookie-aware
                session refresh, and protected app navigation through a Next.js
                BFF boundary.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild className="h-11 px-6 text-sm">
                <Link href="/signin">
                  Try the sign-in flow
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild className="h-11 px-6" variant="outline">
                <Link href="#platform">Explore the starter</Link>
              </Button>
            </div>

            <div className="grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
              {metrics.map((metric) => (
                <div key={metric.label} className="space-y-1">
                  <div className="text-3xl font-semibold text-foreground">
                    {metric.value}
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-rows-[1.15fr_0.85fr]">
          <Card className="rounded-[2rem] border border-border py-0 shadow-sm">
            <CardHeader className="gap-3 border-b border-border px-6 pt-6 pb-5">
              <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                <CalendarRange className="size-3.5" />
                Today at a glance
              </div>
              <CardTitle className="text-3xl font-semibold text-foreground">
                Starter board
              </CardTitle>
              <CardDescription className="max-w-md text-sm leading-6 text-muted-foreground">
                A single surface for protected routes, session state, and auth
                boundary readiness.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 px-6 pt-6 pb-6">
              <div className="grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
                <div className="rounded-[1.5rem] border border-border bg-muted/50 p-4">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Protected shell</span>
                    <span>March 20</span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {[
                      "Route protection check",
                      "Cookie refresh bootstrap",
                      "Authenticated shell demo",
                    ].map((item, index) => (
                      <div
                        key={item}
                        className="rounded-2xl border border-border bg-background p-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-medium text-foreground">
                            {item}
                          </p>
                          <span className="rounded-lg bg-muted px-2 py-1 text-[11px] font-semibold text-muted-foreground">
                            D{index + 1}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">
                          Starter-ready behavior grouped into one protected
                          lane.
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[1.5rem] border border-border bg-muted/50 p-4">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Auth pulse</span>
                    <CheckCheck className="size-4" />
                  </div>
                  <div className="mt-4 space-y-3">
                    {authChecks.map((item) => (
                      <div
                        key={item.team}
                        className="rounded-2xl border border-border bg-background p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {item.team}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {item.status}
                            </p>
                          </div>
                          <span className="text-[11px] font-medium text-muted-foreground">
                            {item.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-[0.9fr_1.1fr]">
            <Card className="rounded-[1.8rem] border border-border">
              <CardHeader className="gap-2">
                <CardTitle className="text-xl text-foreground">
                  Cookie guardrails
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Keep token handling, protected rendering, and session refresh
                  rules in one understandable place.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="rounded-[1.8rem] border border-border bg-muted/60">
              <CardHeader className="gap-2">
                <CardTitle className="text-xl text-foreground">
                  Clear auth boundaries without extra glue code
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Frontend and backend stay separated while browser auth stays
                  behind a predictable BFF boundary.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
