import {
  Body,
  Container,
  Head,
  Html,
  Link,
  Text,
} from "@react-email/components";

interface InviteEmailProps {
  companyName: string;
  inviteUrl: string;
}

export function InviteEmail({ companyName, inviteUrl }: InviteEmailProps) {
  return (
    <Html>
      <Head />
      <Body>
        <Container>
          <Text>Você foi convidado para acessar o sistema da {companyName}</Text>
          <Link href={inviteUrl}>Ativar conta</Link>
        </Container>
      </Body>
    </Html>
  );
}
