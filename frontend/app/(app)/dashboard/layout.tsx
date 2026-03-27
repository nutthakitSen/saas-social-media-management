import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AppSidebar } from "@/components/app-shell/app-sidebar";
import { SiteHeader } from "@/components/app-shell/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {
  buildSigninHref,
  getCurrentUserFromCookieHeader,
  getDisplayName,
  serializeCookies,
} from "@/lib/auth/server";

export const dynamic = "force-dynamic";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const cookieHeader = serializeCookies((await cookies()).getAll());
  const user = await getCurrentUserFromCookieHeader(cookieHeader);

  if (!user) {
    redirect(buildSigninHref("/dashboard"));
  }

  const sidebarUser = {
    name: getDisplayName(user.email),
    email: user.email,
  };

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar user={sidebarUser} variant="inset" />
      <SidebarInset>
        <SiteHeader />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
