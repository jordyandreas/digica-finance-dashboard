"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Typography } from "@/components/atoms/typography";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ParticipantLinkRowProps {
  label: string;
  url: string;
  fallback?: string;
  emptyLabel?: string;
  successMessage: string;
  /** `inline` renders label, truncated URL and copy button on one row. */
  variant?: "stacked" | "inline";
}

export function ParticipantLinkRow({
  label,
  url,
  fallback,
  emptyLabel,
  successMessage,
  variant = "stacked",
}: ParticipantLinkRowProps) {
  const displayValue = url || fallback || emptyLabel || "";
  const canCopy = Boolean(url);

  const handleCopy = async () => {
    if (!url) {
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success(successMessage);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  if (variant === "inline") {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 sm:flex-nowrap">
        <span className="w-32 shrink-0 text-sm font-medium text-foreground">
          {label}
        </span>
        <span
          className={cn(
            "order-3 min-w-0 basis-full truncate font-mono text-xs text-muted-foreground sm:order-none sm:flex-1 sm:basis-auto",
            !canCopy && "italic",
          )}
          title={displayValue}
        >
          {displayValue}
        </span>
        {canCopy ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopy}
            aria-label={`Copy ${label.toLowerCase()}`}
            className="ml-auto h-7 shrink-0 gap-1.5 px-2.5 text-xs sm:ml-0"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <Typography variant="label">{label}</Typography>
      <div className="flex items-center gap-2 rounded-md border bg-muted/40 px-3 py-2">
        <p
          className={`min-w-0 flex-1 break-all text-sm ${
            canCopy ? "" : "text-muted-foreground"
          }`}
        >
          {displayValue}
        </p>
        {canCopy ? (
          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${label.toLowerCase()}`}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <Copy className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
