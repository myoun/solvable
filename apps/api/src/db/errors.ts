function causeChainIncludes(error: unknown, text: string): boolean {
  for (let e: unknown = error; e instanceof Error; e = e.cause) {
    if (e.message.includes(text)) return true;
  }
  return false;
}

export function isUniqueViolation(error: unknown): boolean {
  return causeChainIncludes(error, "UNIQUE constraint failed");
}

export function isForeignKeyViolation(error: unknown): boolean {
  return causeChainIncludes(error, "FOREIGN KEY constraint failed");
}
