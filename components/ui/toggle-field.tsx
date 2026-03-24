"use client";

export function ToggleField({
  label,
  checked,
  onChange,
  helper,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  helper?: string;
}) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--border)] bg-white/75 p-4">
      <div>
        <p className="text-sm font-medium text-[var(--primary-strong)]">{label}</p>
        {helper ? <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{helper}</p> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-1 h-7 w-12 rounded-full transition ${
          checked ? "bg-[var(--primary)]" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </label>
  );
}
