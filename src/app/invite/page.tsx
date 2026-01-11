import { getInviteByToken } from "@/actions/collaborators/get-invite-by-token";
import { AcceptInviteClientWrapper } from "./_components/accept-wrapper";

interface AcceptInvitePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AcceptInvitePage({
  searchParams,
}: AcceptInvitePageProps) {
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
