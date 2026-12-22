import Link from "next/link";
import type { ReactNode } from "react";

/** Small presentational pieces shared by the login and register forms. */

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="gm-frame-wood relative w-full max-w-sm px-4 pt-8 pb-4">
      <h2 className="gm-ribbon gm-sign-title">{title}</h2>
      {children}
    </div>
  );
}

type FieldProps = {
  label: string;
  name: string;
  type?: "text" | "password";
  autoComplete: string;
  defaultValue?: string;
  required?: boolean;
  hint?: string;
};

export function Field({ label, name, type = "text", hint, required = true, ...input }: FieldProps) {
  return (
    <label className="flex flex-col gap-1 text-sm font-bold">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        className="gm-input px-3 py-2 text-base font-semibold"
        {...input}
      />
      {hint && <span className="text-xs font-normal text-[#4a2e1b]/75">{hint}</span>}
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  return (
    <p aria-live="polite" className="min-h-5 text-sm font-semibold text-[#a93632]">
      {message}
    </p>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="gm-btn gm-btn-primary py-2 text-lg"
    >
      {pending ? "Um momento..." : children}
    </button>
  );
}

export function SwitchLink({ question, href, label }: { question: string; href: string; label: string }) {
  return (
    <p className="mt-5 text-center text-sm">
      {question}{" "}
      <Link href={href} className="font-bold text-[#b0502c] underline underline-offset-2">
        {label}
      </Link>
    </p>
  );
}
