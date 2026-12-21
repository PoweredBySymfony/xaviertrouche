// Primitives de sécurité, sans dépendance : TOTP (RFC 6238), chiffrement du secret TOTP,
// hachage des codes de récupération et des codes envoyés par e-mail.
import { createCipheriv, createDecipheriv, createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual, createHash } from 'node:crypto';

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buffer) {
  let bits = 0, value = 0, output = '';
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) { output += BASE32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) output += BASE32[(value << (5 - bits)) & 31];
  return output;
}

export function base32Decode(text) {
  const clean = text.replace(/[\s=]/g, '').toUpperCase();
  let bits = 0, value = 0;
  const bytes = [];
  for (const char of clean) {
    const index = BASE32.indexOf(char);
    if (index < 0) throw new Error('Base32 invalide');
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) { bytes.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(bytes);
}

export const TOTP_STEP = 30;
export const newTotpSecret = () => base32Encode(randomBytes(20));

export function totpAt(secret, counter) {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac('sha1', base32Decode(secret)).update(message).digest();
  const offset = hmac[hmac.length - 1] & 15;
  const code = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return String(code).padStart(6, '0');
}

export const totpCounter = (now = Date.now()) => Math.floor(now / 1000 / TOTP_STEP);

/**
 * Vérifie un code à 6 chiffres : fenêtre ±1 pas (dérive d'horloge), et refus de tout pas déjà utilisé
 * (rejeu). Renvoie le pas accepté, à mémoriser, ou null.
 */
export function verifyTotp(secret, code, { lastCounter = -1, now = Date.now() } = {}) {
  if (!/^\d{6}$/.test(code ?? '')) return null;
  const current = totpCounter(now);
  for (const counter of [current - 1, current, current + 1]) {
    if (counter <= lastCounter) continue;
    if (safeEqual(totpAt(secret, counter), code)) return counter;
  }
  return null;
}

export function otpauthUri({ secret, account, issuer }) {
  const label = encodeURIComponent(`${issuer}:${account}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=${TOTP_STEP}`;
}

export function safeEqual(a, b) {
  const left = Buffer.from(String(a)), right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Chiffrement AES-256-GCM (secret TOTP au repos). La clé vient de ADMIN_ENCRYPTION_KEY. */
export function encrypt(key, plaintext) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return { v: 1, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64') };
}

export function decrypt(key, box) {
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(box.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(box.tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(box.data, 'base64')), decipher.final()]).toString('utf8');
}

/** Hachage lent (scrypt, sel propre) : codes de récupération et codes de secours par e-mail. */
export function hashCode(code) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString('base64')}$${scryptSync(normalizeCode(code), salt, 32).toString('base64')}`;
}

export function checkCode(code, stored) {
  const [scheme, salt, hash] = String(stored).split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  return safeEqual(scryptSync(normalizeCode(code), Buffer.from(salt, 'base64'), 32).toString('base64'), hash);
}

const normalizeCode = code => String(code ?? '').replace(/[\s-]/g, '').toUpperCase();

/** 10 codes de récupération du type ABCD-EFGH-JK (alphabet sans caractères ambigus). */
export function newRecoveryCodes(count = 10) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: count }, () => {
    const raw = Array.from({ length: 10 }, () => alphabet[randomInt(alphabet.length)]).join('');
    return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8)}`;
  });
}

export const isRecoveryCodeShape = code => /^[A-Z0-9]{10}$/.test(normalizeCode(code));
export const newEmailCode = () => String(randomInt(0, 100_000_000)).padStart(8, '0');
export const randomToken = (bytes = 32) => randomBytes(bytes).toString('base64url');
export const sha256 = value => createHash('sha256').update(value).digest('base64url');
