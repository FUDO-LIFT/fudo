import { cn } from "@/lib/utils";
import { forwardRef } from "react";

const Select = forwardRef(
  ({ className, label, error, options, id, ...props }, ref) => {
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
        <select
          ref={ref}
          id={id}
          className={cn(
            "w-full h-12 px-4 bg-bg-secondary border border-border-subtle rounded-lg",
            "text-text-primary appearance-none",
            "transition-colors duration-200",
            "focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30",
            "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M6 8L1 3h10z' fill='%237A7A7A'/%3E%3C/svg%3E\")] bg-no-repeat bg-[position:right_16px_center]",
            error && "border-brand-red",
            className,
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-brand-red mt-1">{error}</p>}
      </div>
    );
  },
);

Select.displayName = "Select";
export default Select;
