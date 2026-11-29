const ALGORITHM = "pbkdf2-sha256";
const ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BYTES = 32;

interface PasswordHash {
  iterations: number;
  salt: Uint8Array<ArrayBuffer>;
  hash: Uint8Array<ArrayBuffer>;
}

async function pbkdf2(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<Uint8Array<ArrayBuffer>> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    key,
    HASH_BYTES * 8,
  );
  return new Uint8Array(bits);
}

function encode({ iterations, salt, hash }: PasswordHash): string {
  const b64 = (bytes: Uint8Array) => bytes.toBase64({ alphabet: "base64url", omitPadding: true });
  return [ALGORITHM, iterations, b64(salt), b64(hash)].join("$");
}

function decode(stored: string): PasswordHash {
  const [algorithm, iterations, salt, hash, ...rest] = stored.split("$");
  const parsedIterations = Number(iterations);
  if (
    algorithm !== ALGORITHM ||
    rest.length > 0 ||
    !Number.isSafeInteger(parsedIterations) ||
    parsedIterations < 1 ||
    !salt ||
    !hash
  ) {
    throw new Error("Unrecognized password hash format");
  }
  const bytes = (s: string) => Uint8Array.fromBase64(s, { alphabet: "base64url" });
  return { iterations: parsedIterations, salt: bytes(salt), hash: bytes(hash) };
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  return encode({ iterations: ITERATIONS, salt, hash: await pbkdf2(password, salt, ITERATIONS) });
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const { iterations, salt, hash } = decode(stored);
  return constantTimeEqual(await pbkdf2(password, salt, iterations), hash);
}
