import crypto from 'node:crypto';
import zlib from 'node:zlib';

export type GerakinPacketKind = 'ideas' | 'script' | 'animation';

export interface GerakinPacketData<T = unknown> {
  v: 1;
  kind: GerakinPacketKind;
  projectId: string;
  ts: number;
  payload: T;
}

const PACKET_PREFIX = 'GRK1';
const VALID_KINDS = new Set<GerakinPacketKind>(['ideas', 'script', 'animation']);

function getCodecSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.ADMIN_SECRET ||
    'gerakin-local-codec-v1'
  );
}

function signBody(body: string): string {
  return crypto
    .createHmac('sha256', getCodecSecret())
    .update(`${PACKET_PREFIX}.${body}`)
    .digest('hex')
    .slice(0, 16);
}

export function encodeGerakinPacket(
  kind: GerakinPacketKind,
  projectId: string,
  payload: unknown
): string {
  if (!VALID_KINDS.has(kind)) {
    throw new Error(`Jenis paket GRK1 tidak valid: ${kind}`);
  }
  const cleanProjectId = String(projectId || '').trim();
  if (!cleanProjectId) {
    throw new Error('projectId wajib diisi untuk membuat paket GRK1.');
  }
  const envelope: GerakinPacketData = {
    v: 1,
    kind,
    projectId: cleanProjectId,
    ts: Date.now(),
    payload,
  };
  const deflated = zlib.deflateRawSync(Buffer.from(JSON.stringify(envelope), 'utf8'));
  const body = deflated.toString('base64url');
  const sig = signBody(body);
  return `${PACKET_PREFIX}.${body}.${sig}`;
}

export function decodeGerakinPacket<T = unknown>(
  token: string,
  expectedProjectId?: string
): GerakinPacketData<T> {
  const raw = String(token || '').trim();
  const match = raw.match(/GRK1\.([A-Za-z0-9_-]+)\.([0-9a-f]{16})/i);
  if (!match) {
    throw new Error('Format paket GRK1 tidak valid.');
  }

  const body = match[1];
  const providedSig = match[2].toLowerCase();
  const expectedSig = signBody(body);

  const a = Buffer.from(providedSig, 'hex');
  const b = Buffer.from(expectedSig, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Error('Tanda tangan paket GRK1 tidak valid atau rusak.');
  }

  let parsed: unknown;
  try {
    const inflated = zlib.inflateRawSync(Buffer.from(body, 'base64url')).toString('utf8');
    parsed = JSON.parse(inflated);
  } catch {
    throw new Error('Isi paket GRK1 rusak dan tidak dapat didekode.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Struktur paket GRK1 tidak valid.');
  }

  const data = parsed as Partial<GerakinPacketData<T>>;
  if (
    data.v !== 1 ||
    !data.kind ||
    !VALID_KINDS.has(data.kind) ||
    typeof data.projectId !== 'string' ||
    !data.projectId.trim()
  ) {
    throw new Error('Metadata paket GRK1 tidak lengkap.');
  }

  if (expectedProjectId && data.projectId !== expectedProjectId.trim()) {
    throw new Error('Paket GRK1 ini berasal dari proyek lain dan tidak dapat diterapkan di sini.');
  }

  return data as GerakinPacketData<T>;
}
