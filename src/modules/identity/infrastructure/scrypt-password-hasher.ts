import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import type { PasswordHasher } from "../application/ports";

const COST = { N: 16_384, r: 8, p: 1 };
const KEY_LENGTH = 64;
const SALT_BYTES = 16;

function derive(
  password: string,
  salt: Buffer,
  keyLength: number,
  options: ScryptOptions,
): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, keyLength, options, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );
}

/** Encoded as `scrypt$N$r$p$saltB64$hashB64`, so cost can change without breaking old hashes. */
export class ScryptPasswordHasher implements PasswordHasher {
  private dummyHash?: Promise<string>;

  async hash(password: string): Promise<string> {
    const salt = randomBytes(SALT_BYTES);
    const key = await derive(password, salt, KEY_LENGTH, COST);
    return ["scrypt", COST.N, COST.r, COST.p, salt.toString("base64"), key.toString("base64")].join("$");
  }

  async verify(password: string, encodedHash: string | null): Promise<boolean> {
    if (encodedHash === null) {
      this.dummyHash ??= this.hash("not-a-real-password");
      await this.matches(password, await this.dummyHash);
      return false;
    }
    return this.matches(password, encodedHash);
  }

  private async matches(password: string, encodedHash: string): Promise<boolean> {
    const [scheme, n, r, p, salt, hash] = encodedHash.split("$");
    if (scheme !== "scrypt" || !salt || !hash) return false;

    const expected = Buffer.from(hash, "base64");
    const options = { N: Number(n), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024 };
    const actual = await derive(password, Buffer.from(salt, "base64"), expected.length, options);
    return timingSafeEqual(actual, expected);
  }
}
