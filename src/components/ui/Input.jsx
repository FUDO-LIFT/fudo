import { cn } from "@/lib/utils";
import { forwardRef } from "react";

const Input = forwardRef(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={id}
            className="block text-sm font-medium text-text-primary"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            "w-full h-12 px-4 bg-bg-secondary border border-border-subtle rounded-lg",
            "text-text-primary placeholder:text-text-tertiary",
            "transition-colors duration-200",
            "focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30",
            error && "border-brand-red",
            className,
          )}
          {...props}
        />

        {error && <p className="text-xs text-brand-red">{error}</p>}
        {helperText && !error && (
          <p className="text-xs text-text-tertiary">{helperText}</p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
export default Input;
