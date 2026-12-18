import { useMemo, useState, type FocusEvent } from "react";
import { focusFirstError, type FieldErrors } from "@/lib/form-errors";

/** Error text under a field, linked to it by invalidProps. */
export function FieldError({ id, errors }: { id: string; errors: FieldErrors }) {
  const message = errors[id];
  return message ? <p id={`${id}-error`} className="text-sm text-destructive">{message}</p> : null;
}

/** Marks a field invalid and points assistive technology at its error text. */
export function invalidProps(id: string, errors: FieldErrors) {
  return errors[id] ? { "aria-invalid": true as const, "aria-describedby": `${id}-error` } : {};
}

/**
 * Shows a field's error once the member has left it, and every error after a
 * submit attempt, when the first invalid field is scrolled to and focused.
 */
export function useFormErrors(errors: FieldErrors) {
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set());
  const [all, setAll] = useState(false);
  const visible = useMemo(() => all ? errors : Object.fromEntries(Object.entries(errors).filter(([id]) => touched.has(id))), [all, errors, touched]);
  function onBlur(event: FocusEvent<HTMLElement>) {
    const id = (event.target as HTMLElement).id;
    if (id) setTouched(prev => prev.has(id) ? prev : new Set(prev).add(id));
  }
  /** True when the form may be submitted. */
  function check(root?: ParentNode | null) {
    if (!Object.keys(errors).length) return true;
    setAll(true);
    window.setTimeout(() => focusFirstError(root ?? document), 80);
    return false;
  }
  /** Show every error without moving focus, e.g. when autosave is blocked. */
  function showAll() { setAll(true); }
  function reset() { setTouched(new Set()); setAll(false); }
  return { visible, onBlur, check, showAll, reset };
}
