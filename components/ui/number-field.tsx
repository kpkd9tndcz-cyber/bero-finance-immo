"use client";

type NumberFieldProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  step?: number;
  helper?: string;
  decimals?: boolean;
};

export function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  min,
  step = 0.01,
  helper,
  decimals = true,
}: NumberFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--primary-strong)]">{label}</span>
      <div className="rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2">
          {prefix ? <span className="text-sm text-[var(--muted)]">{prefix}</span> : null}
          <input
            type="number"
            inputMode={decimals ? "decimal" : "numeric"}
            min={min}
            step={step}
            value={Number.isFinite(value) ? value : 0}
            onChange={(event) => {
              const nextValue = Number(event.target.value);
              onChange(Number.isFinite(nextValue) ? nextValue : 0);
            }}
            className="w-full border-none bg-transparent text-base font-medium text-[var(--foreground)] outline-none"
          />
          {suffix ? <span className="text-sm text-[var(--muted)]">{suffix}</span> : null}
        </div>
      </div>
      {helper ? <span className="mt-2 block text-xs text-[var(--muted)]">{helper}</span> : null}
    </label>
  );
}
