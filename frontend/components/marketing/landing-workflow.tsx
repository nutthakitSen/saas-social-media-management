import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3, Send } from "lucide-react";

import { Button } from "@/components/ui/button";

const steps = [
  {
    number: "01",
    title: "Wire the auth service",
    description:
      "Point the frontend at the backend auth service and keep the integration behind a predictable BFF layer.",
    icon: Clock3,
  },
  {
    number: "02",
    title: "Protect the app routes",
    description:
      "Use cookie hints, session bootstrap, and server checks to control access without fragile client-only gating.",
    icon: CheckCircle2,
  },
  {
    number: "03",
    title: "Build from the shell",
    description:
      "Start feature work from an authenticated shell that already understands sign-in, refresh, and protected navigation.",
    icon: Send,
  },
];

export function LandingWorkflow() {
  return (
    <section className="mx-auto w-full max-w-7xl px-6 pt-8 pb-14 lg:px-10 lg:pb-18">
      <div className="rounded-[2.25rem] border border-border bg-card p-6 shadow-sm md:p-8 lg:p-10">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr]">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">
              Workflow
            </p>
            <h2 className="mt-4 max-w-sm text-4xl leading-tight font-semibold text-foreground">
              A cleaner starting point for cookie-based auth.
            </h2>
            <p className="mt-4 max-w-sm text-base leading-7 text-muted-foreground">
              Every section of this starter is designed to reduce ambiguity:
              where auth lives, how sessions refresh, and how protected routes
              behave.
            </p>

            <div className="mt-8 rounded-[1.75rem] border border-border bg-muted/60 p-6">
              <p className="text-sm leading-7 text-muted-foreground">
                &ldquo;The value is not fancy auth theory. It is having a
                starter that already handles the boring security-critical path
                cleanly.&rdquo;
              </p>
              <p className="mt-4 text-xs font-semibold text-muted-foreground">
                Starter direction
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.number}
                  className="grid gap-4 rounded-[1.75rem] border border-border bg-background p-5 md:grid-cols-[auto_1fr] md:items-start"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-semibold text-muted-foreground">
                      {step.number}
                    </div>
                    <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                      <Icon className="size-5" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </article>
              );
            })}

            <div className="rounded-[1.9rem] border border-border bg-muted/60 p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Ready to operate
                  </p>
                  <h3 className="mt-3 max-w-xl text-3xl leading-tight font-semibold text-balance text-foreground">
                    Start from one clear authentication workflow.
                  </h3>
                </div>
                <Button asChild className="h-11 px-6" size="lg">
                  <Link href="/signin">
                    Go to sign in
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
