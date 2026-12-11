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