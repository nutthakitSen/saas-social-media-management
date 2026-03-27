import {
  BarChart3,
  LayoutPanelTop,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const cards = [
  {
    title: "Protected route baseline",
    description:
      "Start with a protected app shell and route gating that already works with cookie-aware sessions.",
    icon: LayoutPanelTop,
    className: "md:col-span-2 border-border bg-card",
    bodyClassName: "text-muted-foreground",
  },
  {
    title: "BFF auth boundary",
    description:
      "Keep browser auth flows behind Next.js route handlers instead of coupling the client directly to the auth service.",
    icon: Users,
    className: "border-border bg-card",
    bodyClassName: "text-muted-foreground",
  },
  {
    title: "Starter observability",
    description:
      "See where route protection, refresh behavior, and session state live before layering in product-specific features.",
    icon: BarChart3,
    className: "border-border bg-muted/60",
    bodyClassName: "text-muted-foreground",
  },
  {
    title: "Cookie-first security",
    description:
      "Server-side auth boundaries keep sign-in and session behavior easier to reason about.",
    icon: ShieldCheck,
    className: "border-border bg-card",
    bodyClassName: "text-muted-foreground",
  },
];

export function LandingCapabilities() {
  return (
    <section
      id="platform"
      className="mx-auto w-full max-w-7xl px-6 py-8 lg:px-10"
    >
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-[2rem] border border-border bg-card p-6 md:p-8">
          <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            What makes it work
          </div>
          <h2 className="mt-6 max-w-md text-4xl leading-tight font-semibold text-foreground">
            Built as a reusable auth starter with clear boundaries.
          </h2>
          <p className="mt-4 max-w-md text-base leading-7 text-muted-foreground">
            The goal is not to ship a full product here. The goal is to start
            with secure cookies, protected routes, and a clean auth flow that
            future apps can build on.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <Card
                key={card.title}
                className={`rounded-[1.8rem] py-0 ${card.className}`}
              >
                <CardHeader className="gap-3 px-6 pt-6 pb-4">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                    <Icon className="size-5" />
                  </div>
                  <CardTitle className="text-2xl font-semibold text-foreground">
                    {card.title}
                  </CardTitle>
                </CardHeader>
                <CardContent
                  className={`px-6 pb-6 text-sm leading-6 ${card.bodyClassName}`}
                >
                  <CardDescription
                    className={`text-sm leading-6 ${card.bodyClassName}`}
                  >
                    {card.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
