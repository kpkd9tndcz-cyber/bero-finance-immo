"use client";

import type { Frequency } from "@/lib/types";

const options: Array<{ value: Frequency; label: string }> = [
  { value: "hebdomadaire", label: "Hebdo" },
  { value: "mensuel", label: "Mensuel" },
  { value: "bi-mensuel", label: "Bi-mensuel" },
];

export function FrequencySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Frequency;
  onChange: (value: Frequency) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--primary-strong)]">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as Frequency)}
        className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 text-base font-medium text-[var(--foreground)] shadow-sm outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
