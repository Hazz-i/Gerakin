import crypto from 'node:crypto';

function getSecretHex(): string {
  return (
    process.env.KEY_ENCRYPTION_SECRET ||
    '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
  );
}

function deriveUserKey(userId: string): Buffer {
  return crypto
    .createHmac('sha256', Buffer.from(getSecretHex(), 'hex'))
    .update(`gerakin:user-key:${userId}`)
    .digest();
}

export function encryptUserApiKey(userId: string, plaintext: string) {
  const key = deriveUserKey(userId);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const trimmed = plaintext.trim();
  const last4 = trimmed.length >= 4 ? trimmed.slice(-4) : trimmed;
  return {
    ciphertext: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
    last4,
  };
}

export function decryptUserApiKey(
  userId: string,
  payload: { ciphertext: string; iv: string; authTag: string }
): string {
  const key = deriveUserKey(userId);
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(payload.iv, 'base64')
  );
  decipher.setAuthTag(Buffer.from(payload.authTag, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(payload.ciphertext, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}
