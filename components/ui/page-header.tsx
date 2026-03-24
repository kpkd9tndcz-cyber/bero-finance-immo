export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-[0.28em] text-[var(--secondary)]">{eyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--primary-strong)] sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)] sm:text-base">{description}</p>
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}
