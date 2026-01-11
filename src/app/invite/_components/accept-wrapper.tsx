"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AcceptInviteForm } from "./accept-invite-form";
import Image from "next/image";

interface AcceptInviteClientWrapperProps {
  token: string;
  email: string;
}

export function AcceptInviteClientWrapper({
  token,
  email,
}: AcceptInviteClientWrapperProps) {
  return (
    <Card className="gap-6 w-full max-w-md">
      <CardHeader>
        <div className="flex justify-center">
          <Image
            src={"/letter-logo.png"}
            alt="System Logo"
            width={200}
            height={200}
            className="w-30"
          />
        </div>
        <CardTitle>Ative sua conta</CardTitle>
      </CardHeader>
      <CardContent>
        <AcceptInviteForm token={token} email={email} />
      </CardContent>
    </Card>
  );
}
