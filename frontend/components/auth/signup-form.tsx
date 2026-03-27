"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  type AuthErrorResponse,
  type AuthSuccessResponse,
  signupSchema,
  type SignupInput,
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

export function SignupForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data: Partial<AuthSuccessResponse & AuthErrorResponse> =
        await response.json().catch(() => ({
          error: "Unexpected response from the sign-up endpoint.",
        }));

      if (!response.ok) {
        const message = data.error ?? "Unable to create your account right now.";
        setFormError(message);
        toast.error(message);
        return;
      }

      if (!data.user) {
        const message = "The sign-up endpoint did not return a user.";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success(`Account created for ${data.user.email}.`);
      router.push("/dashboard");
      router.refresh();
    } catch {
      const message = "We couldn't reach the sign-up endpoint. Please try again.";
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
            <Input
              {...register("email")}
              aria-invalid={Boolean(errors.email)}
              className="h-11 rounded-lg bg-background"
              id="email"
              inputMode="email"
              placeholder="name@team.com"
              type="email"
            />
            <FieldDescription>
              This matches the backend identity record used for sign-in.
            </FieldDescription>
            <FieldError errors={[errors.email]} />
          </FieldContent>
        </Field>
        <Field
          data-disabled={isSubmitting ? "true" : undefined}
          data-invalid={errors.password ? "true" : undefined}
        >
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <FieldContent>
            <Input
              {...register("password")}
              aria-invalid={Boolean(errors.password)}
              className="h-11 rounded-lg bg-background"
              id="password"
              placeholder="Create a password"
              type="password"
            />
            <FieldDescription>
              Must be at least 8 characters long.
            </FieldDescription>
            <FieldError errors={[errors.password]} />
          </FieldContent>
        </Field>
        <Field
          data-disabled={isSubmitting ? "true" : undefined}
          data-invalid={errors.confirmPassword ? "true" : undefined}
        >
          <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>
          <FieldContent>
            <Input
              {...register("confirmPassword")}
              aria-invalid={Boolean(errors.confirmPassword)}
              className="h-11 rounded-lg bg-background"
              id="confirm-password"
              placeholder="Confirm your password"
              type="password"
            />
            <FieldDescription>Please confirm your password.</FieldDescription>
            <FieldError errors={[errors.confirmPassword]} />
          </FieldContent>
        </Field>
      </FieldGroup>

      <div className="space-y-3">
        {formError ? <FieldError>{formError}</FieldError> : null}
        <Button
          className="h-11 w-full rounded-lg"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Creating account
            </>
          ) : (
            "Create account"
          )}
        </Button>
        <FieldDescription className="px-6 text-center">
          Already have an account?{" "}
          <Link
            className="font-medium text-foreground hover:underline"
            href="/signin"
          >
            Sign in
          </Link>
        </FieldDescription>
      </div>
    </form>
  );
}
