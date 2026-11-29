const b64url = (bytes: Uint8Array) => bytes.toBase64({ alphabet: "base64url", omitPadding: true });
const randomToken = (bytes: number) => b64url(crypto.getRandomValues(new Uint8Array(bytes)));

export interface Pkce {
  verifier: string;
  challenge: string;
}

export async function codeChallengeFor(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return b64url(new Uint8Array(digest));
}

export async function createPkce(): Promise<Pkce> {
  const verifier = randomToken(32);
  return { verifier, challenge: await codeChallengeFor(verifier) };
}

export function createState(): string {
  return randomToken(16);
}
