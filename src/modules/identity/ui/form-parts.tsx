import Link from "next/link";
import type { ReactNode } from "react";

/** Small presentational pieces shared by the login and register forms. */

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="w-full max-w-sm rounded-3xl border border-amber-200 bg-white/90 p-8 shadow-lg shadow-amber-900/10">
      <h2 className="mb-6 text-center text-xl font-semibold text-amber-900">{title}</h2>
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
    <label className="flex flex-col gap-1 text-sm font-medium text-amber-950">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        className="rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2 text-base font-normal outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-300"
        {...input}
      />
      {hint && <span className="text-xs font-normal text-amber-800/70">{hint}</span>}
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  return (
    <p aria-live="polite" className="min-h-5 text-sm text-red-700">
      {message}
    </p>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-amber-600 px-4 py-2.5 font-semibold text-white shadow transition hover:bg-amber-700 disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Um momento..." : children}
    </button>
  );
}

export function SwitchLink({ question, href, label }: { question: string; href: string; label: string }) {
  return (
    <p className="mt-6 text-center text-sm text-amber-900/80">
      {question}{" "}
      <Link href={href} className="font-semibold text-amber-700 underline-offset-2 hover:underline">
        {label}
      </Link>
    </p>
  );
}
