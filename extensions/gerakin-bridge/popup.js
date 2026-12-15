async function refreshPopup() {
  const providers = [
    { id: 'st-claude', url: 'https://claude.ai/*' },
    { id: 'st-chatgpt', url: 'https://chatgpt.com/*' },
    { id: 'st-gemini', url: 'https://gemini.google.com/*' },
  ];

  for (const p of providers) {
    const el = document.getElementById(p.id);
    if (!el) continue;
    try {
      const tabs = await chrome.tabs.query({ url: p.url });
      if (tabs.length > 0) {
        el.textContent = 'Aktif';
        el.className = 'badge ok';
      } else {
        el.textContent = 'Belum dibuka';
        el.className = 'badge off';
      }
    } catch {
      el.textContent = 'Tidak diketahui';
    }
  }

  try {
    const data = await chrome.storage.local.get('bridgeState');
    const st = data && data.bridgeState;
    const statusEl = document.getElementById('last-status');
    if (statusEl && st && st.message) {
      statusEl.textContent = st.message;
    }
  } catch {
    // ignore
  }
}

document.addEventListener('DOMContentLoaded', () => {
  void refreshPopup();
});
