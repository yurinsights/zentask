import Image from "next/image";

export const repositoryUrl = "https://github.com/yurinsights/zentask";

export function Logo() {
  return (
    <a className="logo" href="#inicio" aria-label="ZenTask, início">
      <Image
        unoptimized
        src="/letter-logo.png"
        width={857}
        height={247}
        alt="ZenTask"
      />
    </a>
  );
}

export function NavigationLinks() {
  return (
    <>
      <a href="#funcionalidades">Funcionalidades</a>
      <a href="#como-funciona">Como funciona</a>
      <a href="#relatorios">Relatórios</a>
      <a href="#faq">FAQ</a>
    </>
  );
}
