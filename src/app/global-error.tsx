"use client";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "system-ui", margin: 0 }}>
        <main role="alert" style={{ maxWidth: "28rem", margin: "20vh auto", padding: "1.5rem" }}>
          <strong>ZenTask</strong>
          <h1>Não foi possível abrir o ZenTask.</h1>
          <button style={{ padding: "0.75rem 1rem", cursor: "pointer" }} onClick={reset}>
            Tentar novamente
          </button>
        </main>
      </body>
    </html>
  );
}
