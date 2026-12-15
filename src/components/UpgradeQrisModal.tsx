import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Coins, Crown, X } from 'lucide-react';
import QRCode from 'qrcode';
import { apiFetch } from '@/lib/api';
import { useModalScrollLock } from '@/hooks/useModalScrollLock';
import type { AccountInfo } from '@/types/gerakin';
import { ConfirmDialog } from './ConfirmDialog';
import { useToast } from './ToastProvider';

interface PaymentOrder {
  id: string;
  plan_slug: string;
  amount: number;
  base_amount: number;
  status: 'pending' | 'paid' | 'expired' | 'cancelled' | 'failed';
  qr_code: string;
  qr_url: string;
  simulated?: boolean;
  expires_at: string;
}

interface UpgradeQrisModalProps {
  account: AccountInfo;
  reason: 'project' | 'export' | 'expired' | 'browse' | 'custom_style';
  onClose: () => void;
  onAccountUpdated: (acc: AccountInfo) => void;
}

interface PackageItem {
  slug: string;
  kind: 'plan' | 'credits';
  label: string;
  sub: string;
  price: number;
  strike: number | null;
  featured?: boolean;
  perks: string[];
}

const PACKAGES: PackageItem[] = [
  {
    slug: 'daily',
    kind: 'plan',
    label: 'Harian',
    sub: '1 hari penuh',
    price: 9000,
    strike: null,
    perks: ['5 export MP4', 'Maks 3 menit', '1 gaya custom'],
  },
  {
    slug: 'weekly',
    kind: 'plan',
    label: 'Mingguan',
    sub: '7 hari penuh',
    price: 29000,
    strike: null,
    perks: ['20 export MP4', 'Maks 5 menit', '3 gaya custom'],
  },
  {
    slug: 'monthly',
    kind: 'plan',
    label: 'Bulanan',
    sub: '30 hari, berhenti kapan saja',
    price: 57000,
    strike: null,
    featured: true,
    perks: ['Export 100/bln', 'Maks 10 menit', '10 gaya custom + Automation'],
  },
  {
    slug: 'credits_20',
    kind: 'credits',
    label: '20 Kredit Export',
    sub: 'Tidak kedaluwarsa (720p = 2 kredit)',
    price: 10000,
    strike: null,
    perks: ['20 kredit export', 'Aktif selamanya', 'Tanpa langganan'],
  },
  {
    slug: 'credits_50',
    kind: 'credits',
    label: '50 Kredit Export',
    sub: 'Hemat untuk pemakaian rutin',
    price: 20000,
    strike: null,
    perks: ['50 kredit export', 'Aktif selamanya', 'Tanpa langganan'],
  },
];

const PLAN_PACKAGES = PACKAGES.filter((p) => p.kind === 'plan');
const CREDIT_PACKAGES = PACKAGES.filter((p) => p.kind === 'credits');

function fmtRp(n: number) {
  return `Rp${n.toLocaleString('id-ID')}`;
}

function planDurationLabel(slug: string) {
  if (slug === 'daily') return '1 hari';
  if (slug === 'weekly') return '7 hari';
  if (slug === 'monthly') return '1 bulan (30 hari)';
  return slug;
}

function planSlugLabel(slug: string) {
  if (slug === 'daily') return 'Harian';
  if (slug === 'weekly') return 'Mingguan';
  if (slug === 'monthly') return 'Bulanan';
  return slug;
}

export const UpgradeQrisModal: React.FC<UpgradeQrisModalProps> = ({
  account,
  reason,
  onClose,
  onAccountUpdated,
}) => {
  const { pushToast } = useToast();
  const [activeTab, setActiveTab] = useState<'credits' | 'plan'>('credits');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [order, setOrder] = useState<PaymentOrder | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [remainingText, setRemainingText] = useState('');
  const [pendingAction, setPendingAction] = useState<'close' | 'change-plan' | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [extendCandidate, setExtendCandidate] = useState<PackageItem | null>(null);

  useModalScrollLock(true);

  const isActiveSubPlan =
    (account.plan_slug === 'daily' ||
      account.plan_slug === 'weekly' ||
      account.plan_slug === 'monthly') &&
    (!account.expires_at || new Date(account.expires_at).getTime() > Date.now());

  const isPendingPayment = Boolean(order && order.status === 'pending');

  const resetOrderState = useCallback(() => {
    setOrder(null);
    setSelectedSlug(null);
    setQrDataUrl('');
    setRemainingText('');
    setError('');
  }, []);

  const requestClose = useCallback(() => {
    if (cancelling) return;
    if (isPendingPayment) {
      setPendingAction('close');
      return;
    }
    onClose();
  }, [cancelling, isPendingPayment, onClose]);

  const requestChangePlan = useCallback(() => {
    if (cancelling) return;
    if (isPendingPayment) {
      setPendingAction('change-plan');
      return;
    }
    resetOrderState();
  }, [cancelling, isPendingPayment, resetOrderState]);

  const handleConfirmCancel = useCallback(async () => {
    const action = pendingAction;
    if (!action) return;
    setCancelling(true);
    try {
      if (order && order.status === 'pending') {
        await apiFetch(`/api/billing/qris/${encodeURIComponent(order.id)}/cancel`, {
          method: 'POST',
        }).catch(() => {});
      }
      resetOrderState();
      setPendingAction(null);
      if (action === 'close') {
        onClose();
      }
    } finally {
      setCancelling(false);
    }
  }, [order, pendingAction, resetOrderState, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && pendingAction === null && extendCandidate === null) {
        requestClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pendingAction, extendCandidate, requestClose]);

  const reasonTitle =
    reason === 'export'
      ? 'Kredit / jatah export kamu sudah habis'
      : reason === 'expired'
        ? 'Kredit atau masa aktif paketmu sudah habis'
        : reason === 'custom_style'
          ? 'Gaya custom khusus paket berbayar'
          : 'Pilih paket Gerakin';

  useEffect(() => {
    if (!order?.qr_code) return;
    QRCode.toDataURL(order.qr_code, { width: 280, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [order?.qr_code]);

  useEffect(() => {
    if (!order || order.status !== 'pending') return;

    const updateRemaining = () => {
      const diff = Math.max(0, new Date(order.expires_at).getTime() - Date.now());
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setRemainingText(`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
    };
    updateRemaining();
    const tickTimer = window.setInterval(updateRemaining, 1000);

    const pollTimer = window.setInterval(async () => {
      try {
        const res = await apiFetch<{ order: PaymentOrder; account: AccountInfo }>(
          `/api/billing/qris/${encodeURIComponent(order.id)}`
        );
        setOrder(res.order);
        if (res.order.status === 'paid') {
          setPendingAction(null);
          onAccountUpdated(res.account);
          pushToast('Pembayaran masuk!', 'success');
        }
      } catch {
        // retry silently
      }
    }, 4000);

    return () => {
      window.clearInterval(tickTimer);
      window.clearInterval(pollTimer);
    };
  }, [order, onAccountUpdated, pushToast]);

  const startQrisOrder = async (slug: string) => {
    setSelectedSlug(slug);
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<{ order: PaymentOrder }>('/api/billing/qris', {
        method: 'POST',
        body: JSON.stringify({
          plan_slug: slug,
          ref_code: account.ref_code || null,
        }),
      });
      setOrder(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat kode QRIS.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPackage = (pkg: PackageItem) => {
    if (pkg.kind === 'plan' && isActiveSubPlan) {
      setExtendCandidate(pkg);
      return;
    }
    void startQrisOrder(pkg.slug);
  };

  const handleSimulatePaid = async () => {
    if (!order) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ order: PaymentOrder; account: AccountInfo }>(
        `/api/billing/qris/${encodeURIComponent(order.id)}/simulate-paid`,
        { method: 'POST' }
      );
      setOrder(res.order);
      setPendingAction(null);
      onAccountUpdated(res.account);
      pushToast('Pembayaran masuk!', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal simulasi bayar.');
    } finally {
      setLoading(false);
    }
  };

  const selectedPkg = PACKAGES.find((p) => p.slug === selectedSlug);
  const visiblePackages = activeTab === 'credits' ? CREDIT_PACKAGES : PLAN_PACKAGES;
  const showSelectionScreen = !order;

  const currentExpiryText = account.expires_at
    ? ` (aktif hingga ${new Date(account.expires_at).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })})`
    : '';

  const renderPkgCard = (pkg: PackageItem) => (
    <div
      key={pkg.slug}
      className={`rounded-2xl border border-solid bg-[var(--website-elevated)] p-4 flex flex-col justify-between gap-3.5 transition-colors ${
        pkg.featured
          ? 'border-[var(--website-primary)] ring-1 ring-[var(--website-primary)]/40'
          : 'border-[var(--glass-border)]'
      }`}
    >
      <div>
        <div className="flex justify-between items-center gap-2">
          <strong className="text-[15px] font-bold text-[var(--website-ink)]">{pkg.label}</strong>
          {pkg.featured && <span className="badge badge-sunny shrink-0">Paling laris!</span>}
        </div>
        <div className="text-[var(--website-muted)] text-xs mt-0.5">{pkg.sub}</div>
        <div className="my-3">
          {pkg.strike && (
            <div className="text-[var(--website-muted)] line-through text-xs font-mono">
              {fmtRp(pkg.strike)}
            </div>
          )}
          <div className="font-display text-2xl font-extrabold text-[var(--website-primary)] leading-tight">
            {fmtRp(pkg.price)}
          </div>
        </div>
        <ul className="m-0 p-0 list-none text-xs sm:text-[13px] grid gap-1.5 text-[var(--website-ink)]">
          {pkg.perks.map((perk) => (
            <li key={perk} className="flex items-center gap-2">
              <Check size={14} className="text-emerald-500 shrink-0" aria-hidden="true" />
              <span>{perk}</span>
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        className={
          pkg.featured
            ? 'btn-primary w-full justify-center'
            : 'btn-glass w-full justify-center'
        }
        disabled={loading}
        onClick={() => handleSelectPackage(pkg)}
      >
        {loading && selectedSlug === pkg.slug ? 'Membuat QR…' : 'Pilih & Bayar QRIS'}
      </button>
    </div>
  );

  const modal = (
    <>
      <div
        className="modal-overlay !items-center !justify-center !p-3 sm:!p-4 font-sans"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qris-modal-title"
        style={{ zIndex: 9999 }}
        onClick={requestClose}
      >
        <div
          className="modal-card wide !w-full !max-w-[740px] !rounded-2xl !p-0 !max-h-[88dvh] sm:!max-h-[calc(100dvh-32px)] flex flex-col overflow-hidden bg-[var(--website-surface)] text-[var(--website-ink)] border border-solid border-[var(--glass-border)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Sticky Header (+ Tabs & Deskripsi pada layar pilih paket) */}
          <div
            className={`shrink-0 px-4 pt-4 sm:px-6 sm:pt-6 bg-[var(--website-surface)] ${
              showSelectionScreen ? 'pb-3.5 border-b border-[var(--glass-border)]' : 'pb-2'
            }`}
          >
            <div className="flex justify-between items-start gap-3">
              <div className="min-w-0">
                <h2 id="qris-modal-title" className="font-display m-0 text-lg sm:text-2xl font-bold tracking-tight">
                  {order?.status === 'paid'
                    ? 'Pembayaran masuk!'
                    : order
                      ? 'Bayar via QRIS'
                      : reasonTitle}
                </h2>
                {showSelectionScreen && (
                  <p className="text-[var(--website-muted)] mt-1 mb-0 text-xs sm:text-sm leading-relaxed">
                    Pembayaran otomatis via QRIS — scan dari e-wallet atau m-banking apa pun, langsung aktif tanpa konfirmasi.
                  </p>
                )}
              </div>
              <button
                type="button"
                className="modal-close-btn shrink-0"
                aria-label="Tutup modal"
                title="Tutup"
                onClick={requestClose}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {showSelectionScreen && (
              <div className="mt-3.5 grid gap-2.5">
                <div
                  role="tablist"
                  aria-label="Kategori paket"
                  className="inline-grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--website-elevated)] border border-solid border-[var(--glass-border)] w-full sm:w-auto sm:min-w-[280px]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'credits'}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold border-0 cursor-pointer transition-colors ${
                      activeTab === 'credits'
                        ? 'bg-[var(--website-primary)] text-white shadow-sm'
                        : 'bg-transparent text-[var(--website-muted)] hover:text-[var(--website-ink)]'
                    }`}
                    onClick={() => setActiveTab('credits')}
                  >
                    <Coins size={14} aria-hidden="true" />
                    <span>Kredit</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'plan'}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold border-0 cursor-pointer transition-colors ${
                      activeTab === 'plan'
                        ? 'bg-[var(--website-primary)] text-white shadow-sm'
                        : 'bg-transparent text-[var(--website-muted)] hover:text-[var(--website-ink)]'
                    }`}
                    onClick={() => setActiveTab('plan')}
                  >
                    <Crown size={14} aria-hidden="true" />
                    <span>Langganan</span>
                  </button>
                </div>

                <p className="m-0 text-xs text-[var(--website-muted)]">
                  {activeTab === 'credits'
                    ? 'Beli kredit export satuan tanpa langganan — aktif selamanya & tidak hangus.'
                    : 'Akses jatah export rutin, durasi video lebih panjang, dan gaya custom tanpa batas proyek.'}
                </p>
              </div>
            )}
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
            {error && <div className="banner banner-danger mb-3.5">{error}</div>}

            {/* SCREEN 3: SUKSES */}
            {order?.status === 'paid' ? (
              <div className="text-center py-6 px-2.5">
                <h3 className="font-display text-2xl font-bold m-0 mb-2">
                  Selamat, paket {selectedPkg?.label || order.plan_slug}-mu aktif!
                </h3>
                <p className="text-[var(--website-muted)] m-0 mb-6 text-sm">
                  Semua proyekmu aman dan fitur paket sudah langsung bisa dipakai sekarang.
                </p>
                <button type="button" className="btn-primary" onClick={onClose}>
                  Mulai bikin video
                </button>
              </div>
            ) : order ? (
              /* SCREEN 2: CHECKOUT QRIS */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 items-stretch">
                {/* Kiri (Atas di mobile): Panel QRIS menyatu dengan background modal */}
                <div className="bg-transparent text-center flex flex-col items-center justify-center py-1 sm:py-2">
                  <div className="font-extrabold text-xs uppercase tracking-[0.14em] mb-2.5 text-[var(--website-muted)]">
                    QRIS
                  </div>
                  {qrDataUrl ? (
                    <div className="inline-block rounded-xl bg-white p-2.5 shadow-sm">
                      <img
                        src={qrDataUrl}
                        alt="Kode QRIS"
                        className="w-[180px] sm:w-[216px] h-auto block"
                        style={{ opacity: order.status === 'expired' ? 0.25 : 1 }}
                      />
                    </div>
                  ) : (
                    <div className="w-[200px] h-[200px] sm:w-[236px] sm:h-[236px] rounded-xl border border-dashed border-[var(--glass-border)] flex items-center justify-center text-sm font-medium text-[var(--website-muted)]">
                      Membuat QR…
                    </div>
                  )}

                  {order.status === 'expired' ? (
                    <div className="mt-3.5">
                      <div className="text-red-500 font-bold mb-2 text-sm">Kode kedaluwarsa</div>
                      <button type="button" className="btn-primary" onClick={() => startQrisOrder(order.plan_slug)}>
                        Buat kode baru
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="font-mono text-xl sm:text-2xl font-extrabold text-[var(--website-ink)] mt-3">
                        {fmtRp(order.amount)}
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mt-2 bg-[var(--gerak-soft)] text-[var(--website-primary)] border border-solid border-[var(--website-primary)]/30">
                        Berlaku {remainingText || '15:00'}
                      </div>
                    </>
                  )}
                </div>

                {/* Kanan (Bawah di mobile): Detail pilihan + Total + Tombol aksi */}
                <div className="h-full flex flex-col justify-between gap-4 border-t border-[var(--glass-border)] pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
                  <div className="grid gap-4">
                    <div className="bg-transparent border-0 p-0">
                      <div className="text-[var(--website-muted)] text-[11px] font-bold uppercase tracking-wider">
                        Pilihanmu
                      </div>
                      <div className="font-display text-xl font-extrabold mt-1 text-[var(--website-ink)]">
                        {selectedPkg?.label || order.plan_slug}
                      </div>
                      <ul className="mt-2 mb-0 p-0 list-none text-xs sm:text-sm grid gap-1.5 text-[var(--website-ink)]">
                        {selectedPkg?.perks.map((pk) => (
                          <li key={pk} className="flex items-center gap-2">
                            <Check size={14} className="text-emerald-500 shrink-0" aria-hidden="true" />
                            <span>{pk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="text-[var(--website-muted)] text-xs">
                        Total bayar (termasuk kode unik)
                      </div>
                      <div className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--website-primary)] mt-0.5">
                        {fmtRp(order.amount)}
                      </div>
                      <div className="text-[var(--website-muted)] text-xs mt-0.5 leading-relaxed">
                        Bayar persis sesuai nominal agar terverifikasi otomatis.
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2.5">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn-glass flex-1 justify-center"
                        disabled={cancelling}
                        onClick={requestChangePlan}
                      >
                        Ganti paket
                      </button>
                      {qrDataUrl && (
                        <a
                          href={qrDataUrl}
                          download={`qris-gerakin-${order.id.slice(0, 6)}.png`}
                          className="btn-glass flex-1 justify-center no-underline"
                        >
                          Simpan gambar QR
                        </a>
                      )}
                    </div>

                    {order.simulated && (
                      <div className="banner banner-warn flex-col items-start">
                        <span className="text-xs">
                          Mode dev lokal (gateway QRIS belum diset di .env). Klik tombol di bawah untuk menguji aktivasi otomatis:
                        </span>
                        <button
                          type="button"
                          className="btn-primary text-xs"
                          disabled={loading}
                          onClick={handleSimulatePaid}
                        >
                          Simulasikan Pembayaran Masuk
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* SCREEN 1: GRID PAKET KREDIT / LANGGANAN */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visiblePackages.map(renderPkgCard)}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open && !cancelling) setPendingAction(null);
        }}
        title="Batalkan pembayaran?"
        description="Pembayaran QRIS yang sedang berlangsung akan dibatalkan."
        cancelLabel="Lanjutkan bayar"
        confirmLabel="Ya, batalkan"
        destructive
        busy={cancelling}
        onConfirm={handleConfirmCancel}
      />

      <ConfirmDialog
        open={extendCandidate !== null}
        onOpenChange={(open) => {
          if (!open && !loading) setExtendCandidate(null);
        }}
        title="Perpanjang langganan?"
        description={
          extendCandidate
            ? `Saat ini kamu sudah berlangganan paket ${account.plan_label || planSlugLabel(account.plan_slug)}${currentExpiryText}. Jika kamu berlangganan paket ${extendCandidate.label} lagi, masa aktif langgananmu akan diperpanjang ${planDurationLabel(extendCandidate.slug)}.`
            : ''
        }
        cancelLabel="Batal"
        confirmLabel="Ya, perpanjang"
        destructive={false}
        busy={loading}
        onConfirm={async () => {
          if (!extendCandidate) return;
          const slug = extendCandidate.slug;
          setExtendCandidate(null);
          await startQrisOrder(slug);
        }}
      />
    </>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
