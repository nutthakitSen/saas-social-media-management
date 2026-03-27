import { LandingCapabilities } from "@/components/marketing/landing-capabilities";
import { LandingHero } from "@/components/marketing/landing-hero";
import { LandingWorkflow } from "@/components/marketing/landing-workflow";

export function LandingPage() {
  return (
    <main className="relative overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.05)_1px,transparent_1px)] bg-[size:68px_68px] opacity-30"
      />
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 h-[24rem] w-[24rem] rounded-full bg-muted blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-20 left-0 h-[20rem] w-[20rem] rounded-full bg-muted/70 blur-3xl"
      />

      <div className="relative">
        <LandingHero />
        <LandingCapabilities />
        <LandingWorkflow />
      </div>
    </main>
  );
}
