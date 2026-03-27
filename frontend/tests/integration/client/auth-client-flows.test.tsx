import type { ButtonHTMLAttributes, ReactNode } from "react";

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NavUser } from "@/components/app-shell/nav-user";
import { SigninForm } from "@/components/auth/signin-form";
import { SignupForm } from "@/components/auth/signup-form";
import { authSuccess } from "@/tests/fixtures/auth";
import { jsonResponse } from "@/tests/helpers/http";

const { router, toast } = vi.hoisted(() => ({
  router: {
    push: vi.fn(),
    refresh: vi.fn(),
  },
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => router,
}));

vi.mock("sonner", () => ({
  toast,
}));

vi.mock("@/components/ui/sidebar", async () => {
  const actual =
    await vi.importActual<typeof import("@/components/ui/sidebar")>(
      "@/components/ui/sidebar",
    );

  return {
    ...actual,
    SidebarMenu: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    SidebarMenuButton: ({
      children,
      ...props
    }: ButtonHTMLAttributes<HTMLButtonElement>) => (
      <button type="button" {...props}>
        {children}
      </button>
    ),
    SidebarMenuItem: ({ children }: { children: ReactNode }) => (
      <div>{children}</div>
    ),
    useSidebar: () => ({
      isMobile: false,
    }),
  };
});

vi.mock("@/components/ui/dropdown-menu", () => ({
  DropdownMenu: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuContent: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuGroup: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuItem: ({
    children,
    disabled,
    onSelect,
  }: {
    children: ReactNode;
    disabled?: boolean;
    onSelect?: (event: { preventDefault: () => void }) => void;
  }) => (
    <button
      type="button"
      disabled={disabled}
      onClick={() =>
        onSelect?.({
          preventDefault() {},
        })
      }
    >
      {children}
    </button>
  ),
  DropdownMenuLabel: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuSeparator: () => <hr />,
}));

describe("client auth flows", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    router.push.mockReset();
    router.refresh.mockReset();
    toast.success.mockReset();
    toast.error.mockReset();
  });

  it("submits sign-in and navigates to the requested redirect target", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authSuccess(), 200),
    );

    render(<SigninForm redirectTo="/dashboard?tab=analytics" />);

    fireEvent.change(screen.getByLabelText("Work email"), {
      target: {
        value: "team@example.com",
      },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: {
        value: "password123",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith("/dashboard?tab=analytics");
    });

    expect(router.refresh).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith("Welcome back, team@example.com.");
  });

  it("submits sign-up and navigates into the protected app", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(authSuccess(), 200),
    );

    render(<SignupForm />);

    fireEvent.change(screen.getByLabelText("Work email"), {
      target: {
        value: "team@example.com",
      },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: {
        value: "password123",
      },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: {
        value: "password123",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith("/dashboard");
    });

    expect(router.refresh).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith(
      "Account created for team@example.com.",
    );
  });

  it("logs out from the server-provided user props", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse(
        {
          success: true,
        },
        200,
      ),
    );

    render(
      <NavUser
        user={{
          name: "Team Example",
          email: "team@example.com",
        }}
      />,
    );

    expect(screen.getAllByText("Team Example")).not.toHaveLength(0);
    expect(screen.getAllByText("team@example.com")).not.toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "Log out" }));

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith("/signin");
    });

    expect(router.refresh).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith("You have been logged out.");
  });
});
