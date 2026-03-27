import type { Metadata } from "next";

import { LandingPage } from "@/components/marketing/landing-page";

export const metadata: Metadata = {
  title: "Cookie Auth Starter",
  description:
    "A starter foundation for secure cookie-based authentication, protected routes, and a Next.js BFF auth flow.",
};

export default function HomePage() {
  return <LandingPage />;
}
