import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { SignInForm } from "./_components/sign-in";

export const metadata = {
  title: "Login",
}

export default function Authentication() {
  return (
    <div className="flex min-h-screen justify-center mx-auto max-w-lg p-6 flex-col gap-6">
      <Tabs defaultValue="sign-in">
        <TabsList>
          <TabsTrigger value="sign-in">Entrar</TabsTrigger>
          <TabsTrigger value="sign-up">Criar conta</TabsTrigger>
        </TabsList>
        <TabsContent value="sign-up">
          <SignInForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}