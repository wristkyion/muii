// PIN storage. The PIN is stored as a salted SHA-256 hash, never as plain text.
// This keeps casual access out. It is not a security boundary.

export type PinRecord = { salt: string; hash: string };

const encoder = new TextEncoder();

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function digest(pin: string, salt: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", encoder.encode(`${salt}:${pin}`));
  return toHex(new Uint8Array(buf));
}

export async function makePin(pin: string): Promise<PinRecord> {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  return { salt, hash: await digest(pin, salt) };
}

export async function checkPin(pin: string, record: PinRecord): Promise<boolean> {
  return (await digest(pin, record.salt)) === record.hash;
}