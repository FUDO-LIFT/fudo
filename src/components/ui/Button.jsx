"use client";

import { cn } from "@/lib/utils";
import { forwardRef } from "react";

const Button = forwardRef(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading,
      fullWidth,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-semibold transition-[transform,color,background-color,border-color,box-shadow] duration-200 press-scale rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none relative overflow-hidden group";

    const variants = {
      primary:
        "bg-brand-red text-white hover:bg-brand-red-dark hover:shadow-[0_0_20px_rgba(255,26,26,0.3)] before:absolute before:inset-0 before:-translate-x-full hover:before:translate-x-0 before:bg-white/10 before:transition-transform before:duration-300 before:ease-out",
      secondary:
        "bg-transparent border border-brand-red text-brand-red hover:text-white hover:shadow-[0_0_20px_rgba(255,26,26,0.2)] before:absolute before:inset-0 before:translate-y-full hover:before:translate-y-0 before:bg-brand-red before:transition-transform before:duration-300 before:ease-out before:-z-10 z-0",
      ghost:
        "bg-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary",
      brand: "bg-brand-red text-white hover:bg-brand-red-dark",
    };

    const sizes = {
      sm: "h-9 px-4 text-sm",
      md: "h-12 px-6 text-base",
      lg: "h-14 px-8 text-lg",
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className,
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : null}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
export default Button;
