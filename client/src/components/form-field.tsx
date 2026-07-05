interface FormFieldProps {
  label: string;
  htmlFor: string;
  /** Right-aligned slot next to the label (e.g. "Forgot?" link). */
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}

/** Label + control + error line, matching the prototype's form layout. */
const FormField = ({ label, htmlFor, hint, error, children }: FormFieldProps) => (
  <div>
    <div className="mb-1.5 flex items-center justify-between">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </div>
    {children}
    {error && (
      <p role="alert" className="mt-1.5 text-[13px] font-medium text-error-fg">
        {error}
      </p>
    )}
  </div>
);

export { FormField };
