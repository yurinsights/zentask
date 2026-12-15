export class DomainError extends Error {
  readonly code: "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "INVALID_STATE" | "DELIVERY_FAILED";

  constructor(code: DomainError["code"], message: string) {
    super(message);
    this.code = code;
  }
}
