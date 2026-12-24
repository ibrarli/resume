import { useId, type ComponentProps, type ReactNode } from 'react';
import { ChevronDown } from 'apen-icons';
import { cn, inputClass } from '../../src/lib/ui';

export function Field({ label, children, className, htmlFor }: { label: string; children: ReactNode; className?: string; htmlFor?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-xs font-semibold text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'onChange' | 'value' | 'className'> {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  /** Suggestions shown while typing. Any other text is still accepted. */
  options?: string[];
  className?: string;
}

export function TextField({ label, value = '', onChange, options, className, ...props }: TextFieldProps) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id} className={className}>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        list={options && `${id}-options`}
        className={inputClass}
        {...props}
      />
      {options && (
        <datalist id={`${id}-options`}>
          {options.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      )}
    </Field>
  );
}

export function Select({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <div className={cn('relative min-w-0', className)}>
      <select {...props} className={cn(inputClass, 'cursor-pointer appearance-none truncate pr-9')}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}
