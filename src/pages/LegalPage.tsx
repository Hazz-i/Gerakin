import React from 'react';
import { LandingNavbar } from '@/components/LandingNavbar';
import { navigate, ROUTES } from '@/lib/routes';

interface LegalPageProps {
  page: 'privacy' | 'terms';
  onBack: () => void;
}

const PRIVACY_SECTIONS = [
  {
    title: '1. Informasi Akun & Autentikasi Google OAuth',
    body: 'Saat kamu masuk ke Gerakin menggunakan akun Google (Google OAuth), kami hanya menerima dan menyimpan data profil dasar yang diperlukan: alamat email, nama tampilan, serta informasi paket, saldo kredit export, dan masa aktif langganan. Kami tidak pernah meminta kata sandi Google dan tidak pernah menjual data pribadimu kepada pihak ketiga.',
  },
  {
    title: '2. Proyek, Aset, dan Render Lokal di Browser',
    body: 'Seluruh naskah, pengaturan adegan, logo watermark, dan hasil export MP4 yang kamu buat sepenuhnya milikmu. Proses render dan encoding video MP4 dijalankan secara lokal langsung di browser perangkatmu tanpa mengirimkan frame video ke server render eksternal. Metadata proyek disinkronkan agar dapat diakses kembali saat kamu masuk dari perangkat lain.',
  },
  {
    title: '3. Penggunaan AI & Keamanan API Key (BYOK)',
    body: 'Jika kamu menggunakan fitur Bring Your Own Key (BYOK) untuk penyedia AI atau suara (seperti Gemini atau ElevenLabs), kunci API disimpan dalam bentuk terenkripsi (AES-256-GCM) dengan kunci khusus per pengguna. Prompt dan naskah hanya dikirim ke penyedia AI yang kamu pilih untuk menghasilkan ide, narasi, atau visualisasi adegan.',
  },
  {
    title: '4. Pembayaran & Riwayat Transaksi',
    body: 'Pembayaran upgrade paket maupun top-up kredit export diproses melalui QRIS. Kami hanya mencatat referensi order, nominal, status pembayaran, dan waktu verifikasi guna mengaktifkan paket atau menambahkan kredit secara otomatis. Kami tidak menyimpan PIN, nomor rekening, maupun kredensial e-wallet/m-banking milikmu.',
  },
  {
    title: '5. Penyimpanan, Penghapusan Data, & Hak Pengguna',
    body: 'Kamu berhak mengakses, memperbarui, atau menghapus proyek maupun akunmu kapan saja. Menghapus proyek akan menghapus data proyek tersebut dari penyimpanan lokal dan server kami. Untuk permintaan penghapusan akun permanen atau pertanyaan terkait privasi, hubungi tim dukungan Gerakin melalui halaman kontak atau email resmi layanan.',
  },
];

const TERMS_SECTIONS = [
  {
    title: '1. Ruang Lingkup Layanan',
    body: 'Gerakin adalah studio pembuatan video vertikal berbasis web yang membantu pengguna menyusun ide, naskah, subtitle, efek suara, dan ekspor video MP4 langsung dari browser. Dengan mendaftar atau menggunakan Gerakin, kamu menyetujui seluruh ketentuan yang tercantum di halaman ini.',
  },
  {
    title: '2. Kepemilikan & Lisensi Konten',
    body: 'Seluruh video, naskah, dan hasil export MP4 yang kamu produksi di Gerakin merupakan milikmu sepenuhnya dan boleh digunakan untuk kebutuhan pribadi, edukasi, promosi UMKM, maupun komersial/klien. Kamu bertanggung jawab penuh atas legalitas aset pihak ketiga (gambar, logo, audio, atau merek dagang) yang kamu unggah sendiri.',
  },
  {
    title: '3. Paket, Kredit Export, & Pembayaran',
    body: 'Pengguna baru berhak mendapatkan kredit gratis sesuai ketentuan yang berlaku untuk mencoba fitur studio dan ekspor video. Upgrade paket berlangganan (Harian, Mingguan, Bulanan) maupun top-up kredit export dilakukan melalui QRIS dan aktif otomatis setelah pembayaran terverifikasi. Paket yang sudah aktif atau kredit yang sudah terpakai tidak dapat diuangkan kembali kecuali terjadi kendala teknis yang terverifikasi dari sistem kami.',
  },
  {
    title: '4. Penggunaan Wajar & Larangan',
    body: 'Kamu dilarang menggunakan Gerakin untuk membuat konten yang melanggar hukum, menipu, melanggar hak cipta pihak lain, atau menyebarkan kebencian. Dilarang melakukan rekayasa balik paksa, mengeksploitasi celah sistem, menyalahgunakan kuota otomatis, atau memperjualbelikan akses akun secara tidak sah.',
  },
  {
    title: '5. Ketersediaan Layanan & Performa Perangkat',
    body: 'Karena proses pratinjau animasi dan ekspor MP4 dijalankan langsung di browser perangkat pengguna, kecepatan render dan stabilitas dipengaruhi oleh spesifikasi perangkat serta versi browser yang digunakan. Kami terus melakukan pembaruan berkala untuk meningkatkan kualitas dan keandalan studio.',
  },
  {
    title: '6. Perubahan Ketentuan & Kontak',
    body: 'Kami dapat memperbarui Syarat & Ketentuan maupun Kebijakan Privasi ini sewaktu-waktu seiring pengembangan fitur Gerakin. Jika kamu memiliki pertanyaan, masukan, atau kendala transaksi, silakan hubungi dukungan Gerakin melalui menu Bantuan di dalam aplikasi.',
  },
];

export const LegalPage: React.FC<LegalPageProps> = ({ page }) => {
  const isPrivacy = page === 'privacy';
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <div className="min-h-dvh bg-[var(--website-canvas)] text-[var(--website-ink)]">
      <LandingNavbar onGoLogin={(trial) => navigate(trial ? `${ROUTES.login}?trial=1` : ROUTES.login)} />

      <main className="mx-auto max-w-4xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28">
        <article className="border-0 bg-transparent p-0">
          <h1 className="font-display mt-0 mb-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {isPrivacy ? 'Kebijakan Privasi' : 'Syarat & Ketentuan'}
          </h1>
          <p className="m-0 text-sm leading-relaxed text-[var(--website-muted)] sm:text-[15px]">
            {isPrivacy
              ? 'Penjelasan transparan mengenai bagaimana Gerakin mengumpulkan, melindungi, dan mengelola data akun serta proyek videomu.'
              : 'Ketentuan penggunaan platform studio video vertikal Gerakin, kepemilikan konten, pembayaran, dan hak pengguna.'}
          </p>

          <div className="mt-8 grid gap-6 border-0 bg-transparent pt-2">
            {sections.map((section) => (
              <section key={section.title} className="grid gap-2">
                <h2 className="m-0 text-base font-bold tracking-tight text-[var(--website-ink)] sm:text-[17px]">
                  {section.title}
                </h2>
                <p className="m-0 text-sm leading-7 text-[var(--website-muted)] sm:text-[15px]">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-0 bg-transparent pt-4 text-xs text-[var(--website-muted)]">
            <span>© {new Date().getFullYear()} Gerakin. Seluruh hak cipta dilindungi.</span>
            <button
              type="button"
              className="link-btn text-xs font-semibold"
              onClick={() => navigate(isPrivacy ? ROUTES.terms : ROUTES.privacy)}
            >
              {isPrivacy ? 'Baca Syarat & Ketentuan' : 'Baca Kebijakan Privasi'}
            </button>
          </div>
        </article>
      </main>
    </div>
  );
};
