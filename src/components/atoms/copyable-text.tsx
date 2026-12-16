"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type CopyableTextProps = {
  value: string | null | undefined;
  emptyLabel?: string;
  className?: string;
  valueClassName?: string;
  label?: string;
};

async function copyText(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  } catch (error) {
    console.error("Failed to copy:", error);
    toast.error(`Failed to copy ${label.toLowerCase()}`);
  }
}

export function CopyableText({
  value,
  emptyLabel = "—",
  className,
  valueClassName,
  label = "Value",
}: CopyableTextProps) {
  const trimmed = value?.trim() || "";
  if (!trimmed) {
    return (
      <span className={cn("text-muted-foreground", className)}>
        {emptyLabel}
      </span>
    );
  }

  return (
    <span className={cn("inline-flex max-w-full items-center gap-1", className)}>
      <span className={cn("min-w-0 truncate", valueClassName)}>{trimmed}</span>
      <button
        type="button"
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        onClick={(event) => {
          event.stopPropagation();
          void copyText(trimmed, label);
        }}
        aria-label={`Copy ${label.toLowerCase()}`}
        title={`Copy ${label.toLowerCase()}`}
      >
        <Copy className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}
