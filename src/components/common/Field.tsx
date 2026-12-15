import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

const CONTROL =
  'w-full rounded-lg border bg-white px-3 text-sm text-zinc-900 shadow-sm transition placeholder:text-zinc-400 focus:outline-none focus:ring-4';
const controlState = (error?: string) =>
  error ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-zinc-200 focus:border-indigo-400 focus:ring-indigo-100';

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode;
}

/** Label + control + error/hint wiring. */
export function Field({ label, error, hint, className, children }: FieldProps) {
  const id = useId();
  const describedBy = error || hint ? `${id}-desc` : undefined;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-zinc-700">
        {label}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })}
      {(error || hint) && (
        <p id={describedBy} className={cn('text-xs', error ? 'text-rose-600' : 'text-muted')}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

type WithError = { error?: string };

export function TextInput({ error, className, ...props }: InputHTMLAttributes<HTMLInputElement> & WithError) {
  return <input className={cn(CONTROL, 'h-10', controlState(error), className)} {...props} />;
}

export function TextArea({ error, className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & WithError) {
  return <textarea className={cn(CONTROL, 'min-h-20 py-2', controlState(error), className)} {...props} />;
}

export function Select({ error, className, ...props }: SelectHTMLAttributes<HTMLSelectElement> & WithError) {
  return <select className={cn(CONTROL, 'h-10 pr-8', controlState(error), className)} {...props} />;
}
