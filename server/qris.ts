// GoPay QRIS Gateway Client — mengikuti protokol persis SnapClips (YourClip backend/src/accounts.rs)
import crypto from 'node:crypto';

export interface GatewayCreateQrisResult {
  providerQrisId: string;
  providerTransactionRef: string;
  amount: number;
  baseAmount: number;
  qrCode: string;
  qrUrl: string;
  expiresAt: string;
  simulated?: boolean;
}

export interface GatewayCheckResult {
  paid: boolean;
  transactionId?: string;
  transactionTime?: string;
  amount?: number;
}

function getGatewayConfig() {
  return {
    url: (process.env.GOPAY_GATEWAY_URL || '').replace(/\/+$/, ''),
    apiKey: process.env.GOPAY_GATEWAY_API_KEY || '',
  };
}

export function isLiveQrisConfigured(): boolean {
  const { url, apiKey } = getGatewayConfig();
  return Boolean(url && apiKey);
}

function validProviderQrisId(value: string): boolean {
  return value.length >= 4 && value.length <= 128 && /^[A-Za-z0-9_-]+$/.test(value);
}

export async function createGatewayQris(checkoutAmount: number): Promise<GatewayCreateQrisResult> {
  const { url: gatewayUrl, apiKey } = getGatewayConfig();
  if (!gatewayUrl || !apiKey) {
    const unique = Math.floor(Math.random() * 299) + 1;
    const total = checkoutAmount + unique;
    const qrisId = `dev_qris_${crypto.randomBytes(6).toString('hex')}`;
    const trxId = `GRK-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const qrCode = `00020101021226610014ID.CO.GOPAY.WWW01189360091430000000010215${trxId}52045499530336054${String(total).length.toString().padStart(2, '0')}${total}5802ID5907GERAKIN6007JAKARTA6304DEV0`;
    return {
      providerQrisId: qrisId,
      providerTransactionRef: trxId,
      amount: total,
      baseAmount: checkoutAmount,
      qrCode,
      qrUrl: '',
      expiresAt,
      simulated: true,
    };
  }

  const res = await fetch(`${gatewayUrl}/create-qris`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': apiKey,
    },
    body: JSON.stringify({ amount: checkoutAmount }),
  });

  if (!res.ok) {
    throw new Error(`Gateway QRIS mengembalikan HTTP ${res.status}`);
  }
  const payload = (await res.json()) as {
    success?: boolean;
    data?: {
      qris_id?: string;
      trx_id?: string;
      amount?: number;
      base_amount?: number;
      unique_amount?: number;
      qris_code?: string;
      qris_url?: string;
      expires_at?: string;
    };
  };

  if (!payload.success || !payload.data) {
    throw new Error('Respons gateway QRIS tidak valid.');
  }

  const d = payload.data;
  if (!d.qris_id || !validProviderQrisId(d.qris_id)) {
    throw new Error('qris_id dari gateway tidak valid.');
  }
  if (!d.trx_id || !d.qris_code || typeof d.amount !== 'number') {
    await cancelGatewayQris(d.qris_id).catch(() => {});
    throw new Error('Data QRIS dari gateway tidak lengkap.');
  }

  const validAmount =
    d.base_amount === undefined && d.unique_amount === undefined
      ? d.amount === checkoutAmount
      : d.base_amount === checkoutAmount &&
        typeof d.unique_amount === 'number' &&
        d.unique_amount >= 0 &&
        d.base_amount + d.unique_amount === d.amount;

  if (!validAmount) {
    await cancelGatewayQris(d.qris_id).catch(() => {});
    throw new Error('Nominal QRIS dari gateway tidak cocok.');
  }

  return {
    providerQrisId: d.qris_id,
    providerTransactionRef: d.trx_id,
    amount: d.amount,
    baseAmount: checkoutAmount,
    qrCode: d.qris_code,
    qrUrl: d.qris_url || '',
    expiresAt: d.expires_at || new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  };
}

export async function checkGatewayPayment(
  amount: number,
  trxId: string
): Promise<GatewayCheckResult> {
  const { url: gatewayUrl, apiKey } = getGatewayConfig();
  if (!gatewayUrl || !apiKey) {
    return { paid: false };
  }

  const url = new URL(`${gatewayUrl}/check-payment`);
  url.searchParams.set('amount', String(amount));
  url.searchParams.set('trx_id', trxId);

  const res = await fetch(url.toString(), {
    headers: { 'X-Api-Key': apiKey },
  });
  if (!res.ok) {
    throw new Error(`Gagal mengecek status pembayaran (HTTP ${res.status})`);
  }
  const payload = (await res.json()) as {
    paid?: boolean;
    transaction?: {
      amount?: number;
      transaction_id?: string;
      transaction_time?: string;
    };
  };

  const paid =
    payload.paid === true &&
    payload.transaction?.amount === amount;

  return {
    paid,
    amount: payload.transaction?.amount,
    transactionId: payload.transaction?.transaction_id || trxId,
    transactionTime: payload.transaction?.transaction_time,
  };
}

export async function cancelGatewayQris(providerQrisId: string): Promise<string> {
  const { url: gatewayUrl, apiKey } = getGatewayConfig();
  if (!gatewayUrl || !apiKey) {
    return 'CANCELLED';
  }
  const res = await fetch(`${gatewayUrl}/api/qr-cancel/${encodeURIComponent(providerQrisId)}`, {
    method: 'POST',
    headers: { 'X-Api-Key': apiKey },
  });
  if (!res.ok) {
    throw new Error(`Gagal membatalkan QRIS (HTTP ${res.status})`);
  }
  const payload = (await res.json()) as { success?: boolean; status?: string };
  return (payload.status || 'CANCELLED').toUpperCase();
}
