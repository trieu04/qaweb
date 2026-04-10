interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
}

export function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      {eyebrow ? <span className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-primary">{eyebrow}</span> : null}
      <h2 className="text-3xl font-semibold tracking-tight text-brand-ink md:text-4xl">{title}</h2>
      {description ? <p className="text-base leading-7 text-brand-ink-muted">{description}</p> : null}
    </div>
  );
}
