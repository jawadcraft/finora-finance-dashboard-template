import { cloneElement, forwardRef, isValidElement, useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input ref={ref} className={cn("field-input h-10", className)} {...props} />
  ),
);
Input.displayName = "Input";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn("field-input min-h-24 resize-y", className)} {...props} />
));
Textarea.displayName = "Textarea";

export const Select = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <div className="relative">
    <select
      ref={ref}
      className={cn("field-input h-10 cursor-pointer appearance-none pr-10", className)}
      {...props}
    >
      {children}
    </select>
    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
  </div>
));
Select.displayName = "Select";

interface FieldProps {
  label?: React.ReactNode;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
  htmlFor?: string;
}

function isFormControl(element: React.ReactElement): boolean {
  const displayName = (element.type as { displayName?: string }).displayName;
  if (displayName && ["Input", "Select", "Textarea"].includes(displayName)) return true;
  return (
    typeof element.type === "string" && ["input", "select", "textarea"].includes(element.type)
  );
}

export function Field({ label, error, hint, children, className, htmlFor }: FieldProps) {
  const generatedId = useId();
  const labelId = `${generatedId}-label`;
  let controlId = htmlFor ?? `${generatedId}-control`;
  let control = children;
  let labelable = Boolean(htmlFor);

  if (isValidElement(children)) {
    const childProps = children.props as { id?: string };
    if (childProps.id) {
      controlId = childProps.id;
      labelable = true;
    } else if (isFormControl(children)) {
      control = cloneElement(children as React.ReactElement<{ id?: string }>, {
        id: controlId,
      });
      labelable = true;
    }
  }

  return (
    <div className={className}>
      {label ? (
        labelable ? (
          <label id={labelId} htmlFor={controlId} className="field-label">
            {label}
          </label>
        ) : (
          <span className="field-label">{label}</span>
        )
      ) : null}
      {control}
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[11px] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
