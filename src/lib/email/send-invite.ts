import { render } from "@react-email/render";
import { InviteEmail } from "./invite-email";
import { resend } from "./resend";

type SendInviteEmailProps = {
  email: string;
  inviteUrl: string;
  company: {
    id: string;
    name: string;
  };
};

export async function sendInviteEmail({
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

  const { error } = await resend.emails.send({
    from: "teste@resend.dev",
    to: email,
    subject: `Aceite o convite para desbloquear o acesso à ${company.name} workspace!`,
    html,
  });
  if (error) throw new Error("Resend recusou o envio");
}
