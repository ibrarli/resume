import type { ComponentProps } from 'react';

interface TextAreaProps extends Omit<ComponentProps<'textarea'>, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string) => void;
}

/** Grows with its text where the browser supports it, and scrolls elsewhere. */
export function TextArea({ value, onChange, ...props }: TextAreaProps) {
  return (
    <textarea
      rows={4}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="field-sizing-content max-h-96 min-h-28 w-full resize-y rounded-2xl border border-input bg-card px-4 py-3 text-sm leading-relaxed transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/15"
      {...props}
    />
  );
}
