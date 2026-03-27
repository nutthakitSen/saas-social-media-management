"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

const Toaster = ({ ...props }: ToasterProps) => {
  const toastCardClassName = cn(
    "group relative overflow-hidden rounded-[1.15rem] border border-border/75 bg-card/94 px-3.5 py-3 text-foreground shadow-[0_18px_38px_-24px_rgba(15,23,42,0.28)] ring-1 ring-foreground/5 backdrop-blur-xl supports-[backdrop-filter]:bg-card/82"
  )
  const actionButtonClassName = cn(
    "inline-flex h-7 shrink-0 items-center justify-center rounded-md bg-primary px-2.5 text-[0.76rem] font-medium text-primary-foreground shadow-none outline-none transition-colors",
    "focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50"
  )
  const cancelButtonClassName = cn(
    "inline-flex h-7 shrink-0 items-center justify-center rounded-md border border-border/70 bg-background/82 px-2.5 text-[0.76rem] font-medium text-foreground shadow-none outline-none transition-colors",
    "focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50"
  )

  return (
    <Sonner
      closeButton
      duration={4200}
      expand
      gap={10}
      position="top-right"
      theme="light"
      visibleToasts={4}
      className="toaster group"
      mobileOffset={{ top: 16, left: 16, right: 16 }}
      icons={{
        success: (
          <CircleCheckIcon className="size-4.5" />
        ),
        info: (
          <InfoIcon className="size-4.5" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4.5" />
        ),
        error: (
          <OctagonXIcon className="size-4.5" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
        close: <XIcon className="size-3.25" />,
      }}
      offset={18}
      style={
        {
          "--width": "min(22.5rem, calc(100vw - 1.25rem))",
          "--normal-bg": "var(--card)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "calc(var(--radius) * 1.85)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          actionButton: actionButtonClassName,
          cancelButton: cancelButtonClassName,
          closeButton:
            "!left-auto !right-2.5 !top-1/2 !translate-x-0 !-translate-y-1/2 size-6 rounded-full border border-border/65 bg-background/76 text-muted-foreground shadow-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/35",
          content: "gap-1 pt-0.5 pr-7",
          default:
            "[&_[data-icon]]:border-border/65 [&_[data-icon]]:bg-muted/62 [&_[data-icon]]:text-foreground",
          description:
            "text-[0.8rem] leading-5 text-muted-foreground",
          error:
            "[&_[data-icon]]:border-rose-200/75 [&_[data-icon]]:bg-rose-50/90 [&_[data-icon]]:text-rose-700",
          icon:
            "mt-0.5 flex size-8 items-center justify-center rounded-xl border border-border/65 bg-muted/65 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.48)]",
          info:
            "[&_[data-icon]]:border-sky-200/75 [&_[data-icon]]:bg-sky-50/90 [&_[data-icon]]:text-sky-700",
          loading:
            "[&_[data-icon]]:border-border/65 [&_[data-icon]]:bg-muted/70 [&_[data-icon]]:text-foreground",
          success:
            "[&_[data-icon]]:border-emerald-200/75 [&_[data-icon]]:bg-emerald-50/90 [&_[data-icon]]:text-emerald-700",
          title:
            "text-[0.91rem] font-semibold tracking-[-0.01em] text-foreground",
          toast: toastCardClassName,
          warning:
            "[&_[data-icon]]:border-amber-200/75 [&_[data-icon]]:bg-amber-50/90 [&_[data-icon]]:text-amber-700",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
