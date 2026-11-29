const VERSION = "v1";
const MIN_SECRET_LENGTH = 32;
const IV_BYTES = 12;

const utf8 = new TextEncoder();
const b64 = (bytes: Uint8Array) => bytes.toBase64({ alphabet: "base64url", omitPadding: true });
const unb64 = (s: string) => Uint8Array.fromBase64(s, { alphabet: "base64url" });

export interface TokenCipher {
  encrypt(plaintext: string, context: string): Promise<string>;
  decrypt(sealed: string, context: string): Promise<string>;
}

export async function createTokenCipher(secret: string): Promise<TokenCipher> {
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`SOLVABLE_SECRET must be at least ${MIN_SECRET_LENGTH} characters`);
  }

  const material = await crypto.subtle.importKey("raw", utf8.encode(secret), "HKDF", false, [
    "deriveKey",
  ]);
  const key = await crypto.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: new Uint8Array(),
      info: utf8.encode("solvable/token-cipher/v1"),
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );

  return {
    async encrypt(plaintext, context) {
      const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
      const ciphertext = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv, additionalData: utf8.encode(context) },
        key,
        utf8.encode(plaintext),
      );
      return [VERSION, b64(iv), b64(new Uint8Array(ciphertext))].join(".");
    },

    async decrypt(sealed, context) {
      const [version, iv, ciphertext, ...rest] = sealed.split(".");
      if (version !== VERSION || !iv || !ciphertext || rest.length > 0) {
        throw new Error("Unrecognized sealed token format");
      }
      const plaintext = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: unb64(iv), additionalData: utf8.encode(context) },
        key,
        unb64(ciphertext),
      );
      return new TextDecoder().decode(plaintext);
    },
  };
}
