export function HeadingTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="text-2xl font-semibold tracking-[-0.025em] text-balance sm:text-[28px] sm:leading-tight">
      {children}
    </h1>
  );
}

export function SubheadingTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-base font-medium tracking-tight text-muted-foreground">
      {children}
    </h2>
  );
}

export function TextParagraph({ children }: { children: React.ReactNode }) {
  return <p className="text-base text-foreground">{children}</p>;
}

export function TextSmall({ children }: { children: React.ReactNode }) {
  return <span className="text-sm text-foreground">{children}</span>;
}