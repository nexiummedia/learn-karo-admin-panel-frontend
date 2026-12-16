"use client";

import React, { forwardRef } from "react";
import { Loader2 } from "lucide-react";

export interface SwitchProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange" | "size"
> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  offLabel?: string;
  onLabel?: string;
  isLoading?: boolean;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      className = "",
      checked,
      onCheckedChange,
      label,
      offLabel,
      onLabel,
      isLoading = false,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    const isDisabled = Boolean(disabled || isLoading);
    const derivedLabel = label || onLabel || offLabel;
    const inputId =
      id ||
      (derivedLabel ? `switch-${derivedLabel.toLowerCase().replace(/\s+/g, "-")}` : undefined);

    return (
      <label
        htmlFor={inputId}
        className={`inline-flex items-center gap-2 select-none ${
          isDisabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
        } ${className}`}
      >
        {offLabel && (
          <span
            className={`text-xs whitespace-nowrap transition-colors ${
              !checked ? "font-semibold text-slate-900" : "font-medium text-slate-400"
            }`}
          >
            {offLabel}
          </span>
        )}

        <span className="relative inline-flex items-center shrink-0">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            role="switch"
            checked={checked}
            disabled={isDisabled}
            onChange={(e) => onCheckedChange(e.target.checked)}
            className="sr-only peer"
            {...props}
          />
          <span
            className={`w-9 h-5 rounded-full transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-slate-400/60 peer-focus-visible:ring-offset-1 ${
              checked ? "bg-emerald-600" : "bg-slate-200"
            }`}
          />
          <span
            className={`absolute left-0.5 w-4 h-4 rounded-full bg-white shadow-xs transition-transform duration-200 flex items-center justify-center ${
              checked ? "translate-x-4" : "translate-x-0"
            }`}
          >
            {isLoading && <Loader2 className="w-2.5 h-2.5 animate-spin text-slate-500" />}
          </span>
        </span>

        {onLabel && (
          <span
            className={`text-xs whitespace-nowrap transition-colors ${
              checked ? "font-semibold text-emerald-700" : "font-medium text-slate-400"
            }`}
          >
            {onLabel}
          </span>
        )}

        {!onLabel && !offLabel && label && (
          <span className="text-xs font-medium text-slate-700 whitespace-nowrap">{label}</span>
        )}
      </label>
    );
  }
);

Switch.displayName = "Switch";
