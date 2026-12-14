export function PageEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.13em] text-[color-mix(in_oklab,var(--primary)_72%,var(--foreground))] before:h-0.5 before:w-5 before:rounded-full before:bg-primary before:content-['']">
      {children}
    </span>
  );
}

export function HeadingTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] leading-[1.1] text-balance sm:text-4xl">
      {children}
    </h1>
  );
}

export function SubheadingTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-sans text-xs leading-snug text-muted-foreground sm:text-[13px]">
      {children}
    </h2>
  );
}

export function TextParagraph({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-sans text-sm leading-relaxed text-foreground">
      {children}
    </p>
  );
}

export function TextSmall({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-sans text-xs leading-snug text-muted-foreground">
      {children}
    </span>
  );
}