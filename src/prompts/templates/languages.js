var l = (e) => e ?? `id`;
var d = {
  ...Object.fromEntries(
    ['العربية', 'Español', 'Português', 'हिन्दी', '中文', '日本語', '한국어', 'Français', 'Deutsch'].map(
      (lang) => [lang, lang],
    ),
  ),
  id: `bahasa Indonesia`,
  en: `bahasa Inggris (English) yang natural dan santai seperti kreator konten berbahasa Inggris`,
  ms: `bahasa Melayu Malaysia (BUKAN bahasa Indonesia): pakai kosakata dan ejaan Malaysia, misalnya 'kereta' bukan 'mobil', 'wang/duit' bukan 'uang', 'kedai' bukan 'toko', 'tak' untuk 'tidak', 'awak' untuk 'kamu', 'betul-betul' untuk 'benar-benar'`,
};
var B = 0.05;
export { l as ht, d as vt, B as interval };
