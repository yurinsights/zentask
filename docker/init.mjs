import { existsSync, writeFileSync, chmodSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";

for (const name of ["database", "auth"]) {
  const path = "/keys/" + name;
  if (!existsSync(path)) {
    writeFileSync(path, randomBytes(32).toString("base64url"), { flag: "wx" });
  }
}
if (!existsSync("/keys/cert.pem") || !existsSync("/keys/key.pem")) execFileSync("openssl", [
  "req", "-x509", "-newkey", "rsa:2048", "-noenc", "-days", "3650",
  "-subj", "/CN=db", "-addext", "subjectAltName=DNS:db",
  "-keyout", "/keys/key.pem", "-out", "/keys/cert.pem",
]);
chmodSync("/keys/key.pem", 0o600);
