import { render } from "@react-email/render";
import { InviteEmail } from "./invite-email";
import { resend } from "./resend";
import { env } from "@/server/env";

type SendInviteEmailProps = {
  inviteId: string;
  email: string;
  inviteUrl: string;
  company: {
    id: string;
    name: string;
  };
};

export async function sendInviteEmail({
  inviteId,
  email,
  inviteUrl,
  company,
}: SendInviteEmailProps) {
  const parsedUrl = new URL(inviteUrl);
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new Error("URL de convite inválida");
  }

  const html = await render(
    InviteEmail({
      companyName: company.name,
      inviteUrl: parsedUrl.toString(),
    }),
  );

  const { data, error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to: email,
    subject: `Aceite o convite para desbloquear o acesso à ${company.name} workspace!`,
    html,
  }, { idempotencyKey: `invite/${inviteId}` });
  if (data?.id) return "sent";
  const status = error?.statusCode;
  return status && status >= 400 && status < 500 && status !== 408
    ? "rejected"
    : "unknown";
}
