import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";
import { getInviteByToken } from "@/modules/collaborators/queries/get-invite-by-token";
import { AcceptInviteClientWrapper } from "./_components/accept-wrapper";

interface AcceptInvitePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default function AcceptInvitePage({
  searchParams,
}: AcceptInvitePageProps) {
  return (
    <Suspense fallback={<Fallback />}>
      <AcceptInviteContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AcceptInviteContent({ searchParams }: AcceptInvitePageProps) {
  const params = await searchParams;
  const token = Array.isArray(params.token) ? params.token[0] : params.token;

  if (!token) return <p>Token inválido.</p>;

  let invite;
  try {
    invite = await getInviteByToken(token);
  } catch {
    return <p>Convite inválido ou expirado</p>;
  }

  return (
    <div className="min-h-dvh grid place-items-center px-4">
      <AcceptInviteClientWrapper token={token} email={invite.email} />
    </div>
  );
}
