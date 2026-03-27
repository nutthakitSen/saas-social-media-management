"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  type AuthErrorResponse,
  type AuthSuccessResponse,
  signinSchema,
  type SigninInput,
} from "@/lib/auth/schema";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type SigninFormProps = {
  redirectTo: string;
};

export function SigninForm({ redirectTo }: SigninFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<SigninInput>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    try {
      const response = await fetch("/api/auth/signin", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data: Partial<AuthSuccessResponse & AuthErrorResponse> =
        await response.json().catch(() => ({
          error: "Unexpected response from the sign-in endpoint.",
        }));

      if (data.user) {
        toast.success(`Welcome back, ${data.user.email}.`);
      } else if (response.ok) {
        toast.success("Welcome back.");
      }

      if (!response.ok) {
        const message = data.error ?? "Unable to sign in right now.";
        setFormError(message);
        toast.error(message);
        return;
      }

      if (!data.user) {
        const message = "The sign-in endpoint did not return a user.";
        setFormError(message);
        toast.error(message);
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      const message = "We couldn't reach the sign-in endpoint. Please try again.";
      setFormError(message);
      toast.error(message);
    }
  });

  return (
    <form className="space-y-6" noValidate onSubmit={onSubmit}>
      <FieldGroup>
        <Field
          data-disabled={isSubmitting ? "true" : undefined}
          data-invalid={errors.email ? "true" : undefined}
        >
          <FieldLabel htmlFor="email">Work email</FieldLabel>
          <FieldContent>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                {...register("email")}
                aria-invalid={Boolean(errors.email)}
                autoComplete="email"
                className="h-11 rounded-lg bg-background pl-10"
                id="email"
                inputMode="email"
                placeholder="name@team.com"
                type="email"
              />
            </div>
            <FieldDescription>
              Use the email attached to your workspace.
            </FieldDescription>
            <FieldError errors={[errors.email]} />
          </FieldContent>
        </Field>

        <Field
          data-disabled={isSubmitting ? "true" : undefined}
          data-invalid={errors.password ? "true" : undefined}
        >
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Link
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              href="/signup"
            >
              Need an account?
            </Link>
          </div>
          <FieldContent>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                {...register("password")}
                aria-invalid={Boolean(errors.password)}
                autoComplete="current-password"
                className="h-11 rounded-lg bg-background pl-10"
                id="password"
                placeholder="Enter your password"
                type="password"
              />
            </div>
            <FieldDescription>
              Your session stays managed server-side with secure cookies.
            </FieldDescription>
            <FieldError errors={[errors.password]} />
          </FieldContent>
        </Field>
      </FieldGroup>

      <div className="space-y-3">
        {formError ? <FieldError>{formError}</FieldError> : null}
        <Button
          className="h-11 w-full rounded-lg text-sm font-semibold"
          disabled={isSubmitting}
          size="lg"
          type="submit"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Signing in
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </div>
    </form>
  );
}
