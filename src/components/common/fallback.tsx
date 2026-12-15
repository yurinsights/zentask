import { Spinner } from "../ui/spinner";

export const Fallback = () => {
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center gap-3 text-sm text-muted-foreground">
      <Spinner aria-hidden="true" className="size-5" />
      Carregando dados…
    </div>
  );
};