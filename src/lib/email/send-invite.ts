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
  company
}: SendInviteEmailProps ) {
  const html = `
    <p>Você foi convidado para acessar o sistema da ${company.name}</p>
    <a href="${inviteUrl}">Ativar conta</a>
  `;

  try {
    await resend.emails.send({
      from: "teste@resend.dev",
      to: email,
      subject: `Aceite o convite para desbloquear o acesso à ${company.name} workspace!`,
      html,
    });

  } catch (err) {
    throw err;
  }
}
