'use client';

import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react';

/**
 * AdminInput — wraps a labelled form field with consistent mobile sizing
 * (44px minimum touch target), accessible label, optional hint text.
 *
 * Use <AdminField> for non-inputs (like a checkbox row) where you still want
 * the label + hint pattern.
 */

interface FieldShellProps {
  id?: string;
  label: ReactNode;
  hint?: ReactNode;
  required?: boolean;
  span?: 1 | 2; // 2 = full-width (md:col-span-2)
  children: ReactNode;
}

function FieldShell({ id, label, hint, required, span, children }: FieldShellProps) {
  return (
    <div className={span === 2 ? 'md:col-span-2' : undefined}>
      <label
        htmlFor={id}
        className="block text-xs uppercase tracking-institutional text-amber-600 font-semibold"
      >
        {label}
        {required ? <span className="text-amber-700 ml-1" aria-hidden>*</span> : null}
      </label>
      <div className="mt-1">{children}</div>
      {hint ? <p className="text-[10px] text-slate-500 mt-1">{hint}</p> : null}
    </div>
  );
}

const inputClass =
  'input-rule min-h-[44px] md:min-h-0 w-full text-base md:text-sm py-2.5 md:py-1';

interface AdminInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  id?: string;
  label: ReactNode;
  hint?: ReactNode;
  required?: boolean;
  span?: 1 | 2;
}

export function AdminInput({ id, label, hint, required, span, className, ...rest }: AdminInputProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} required={required} span={span}>
      <input id={id} required={required} className={inputClass + ' ' + (className ?? '')} {...rest} />
    </FieldShell>
  );
}

interface AdminTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id?: string;
  label: ReactNode;
  hint?: ReactNode;
  required?: boolean;
  span?: 1 | 2;
}

export function AdminTextarea({ id, label, hint, required, span, className, rows = 3, ...rest }: AdminTextareaProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} required={required} span={span}>
      <textarea
        id={id}
        required={required}
        rows={rows}
        className={
          'input-rule w-full text-base md:text-sm py-2.5 md:py-1 leading-relaxed resize-y ' + (className ?? '')
        }
        {...rest}
      />
    </FieldShell>
  );
}

interface AdminSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id?: string;
  label: ReactNode;
  hint?: ReactNode;
  required?: boolean;
  span?: 1 | 2;
  children: ReactNode;
}

export function AdminSelect({ id, label, hint, required, span, className, children, ...rest }: AdminSelectProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} required={required} span={span}>
      <select
        id={id}
        required={required}
        className={
          'input-rule min-h-[44px] md:min-h-0 w-full text-base md:text-sm py-2.5 md:py-1 bg-paper ' +
          (className ?? '')
        }
        {...rest}
      >
        {children}
      </select>
    </FieldShell>
  );
}

/** Touch-friendly checkbox row used for boolean toggles. */
export function AdminCheckbox({
  id,
  label,
  checked,
  onChange,
}: {
  id?: string;
  label: ReactNode;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="inline-flex items-center gap-2 min-h-[44px] text-sm text-slate-700 cursor-pointer select-none"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 border border-rule text-forest-800 focus:ring-2 focus:ring-amber-500 rounded-sm"
      />
      <span>{label}</span>
    </label>
  );
}