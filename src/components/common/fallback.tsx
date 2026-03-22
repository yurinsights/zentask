import { Spinner } from "../ui/spinner";

export const Fallback = () => {
  return (
    <div className="flex flex-col items-center min-h-[60vh] justify-center py-16 space-y-6">
      <Spinner className="size-10" />

      <div className="text-center space-y-1">
        <p className="text-xl font-medium">Carregando dados</p>
        <p className="text-lg text-muted-foreground">
          Buscando informações... <br />
          Por favor, aguarde.
        </p>
      </div>
    </div>
  );
};