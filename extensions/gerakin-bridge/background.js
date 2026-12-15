const PROVIDER_CONFIG = {
  claude: {
    name: 'Claude',
    newUrl: 'https://claude.ai/new',
    matchPattern: 'https://claude.ai/*',
  },
  chatgpt: {
    name: 'ChatGPT',
    newUrl: 'https://chatgpt.com/',
    matchPattern: 'https://chatgpt.com/*',
  },
  gemini: {
    name: 'Gemini',
    newUrl: 'https://gemini.google.com/app',
    matchPattern: 'https://gemini.google.com/*',
  },
};

function notifyTab(tabId, payload) {
  if (!tabId) return;
  chrome.tabs.sendMessage(tabId, payload).catch(() => {});
}

function saveBridgeState(patch) {
  chrome.storage.local
    .set({
      bridgeState: {
        ...patch,
        updatedAt: Date.now(),
      },
    })
    .catch(() => {});
}

function waitForTabComplete(tabId, timeoutMs = 25000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(onUpdated);
      resolve();
    }, timeoutMs);

    function onUpdated(updatedId, info) {
      if (updatedId === tabId && info.status === 'complete') {
        clearTimeout(timer);
        chrome.tabs.onUpdated.removeListener(onUpdated);
        resolve();
      }
    }

    chrome.tabs.get(tabId, (tab) => {
      if (chrome.runtime.lastError) {
        clearTimeout(timer);
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      if (tab && tab.status === 'complete') {
        clearTimeout(timer);
        resolve();
        return;
      }
      chrome.tabs.onUpdated.addListener(onUpdated);
    });
  });
}

async function resolvePrompt(ticketUrl, authToken, promptFallback, originUrl) {
  if (ticketUrl) {
    const absoluteUrl = /^https?:\/\//i.test(ticketUrl)
      ? ticketUrl
      : `${(originUrl || '').replace(/\/+$/, '')}${ticketUrl.startsWith('/') ? '' : '/'}${ticketUrl}`;
    const headers = {};
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    const res = await fetch(absoluteUrl, { method: 'GET', headers });
    const data = await res.json().catch(() => ({}));
    if (res.ok && typeof data.prompt === 'string' && data.prompt.trim()) {
      return data.prompt;
    }
    if (!promptFallback) {
      throw new Error(data.error || `Gagal mengambil tiket prompt (${res.status}).`);
    }
  }
  if (typeof promptFallback === 'string' && promptFallback.trim()) {
    return promptFallback;
  }
  throw new Error('Prompt kosong dan tiket tidak tersedia.');
}

async function findOrOpenProviderTab(provider) {
  const cfg = PROVIDER_CONFIG[provider];
  if (!cfg) throw new Error(`Penyedia AI tidak dikenal: ${provider}`);

  const existing = await chrome.tabs.query({ url: cfg.matchPattern });
  if (existing && existing.length > 0 && existing[0].id) {
    const tab = existing[0];
    await chrome.tabs.update(tab.id, { active: true });
    if (tab.windowId) {
      await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {});
    }
    await waitForTabComplete(tab.id);
    return tab.id;
  }

  const created = await chrome.tabs.create({ url: cfg.newUrl, active: true });
  if (!created.id) throw new Error(`Gagal membuka tab ${cfg.name}.`);
  await waitForTabComplete(created.id);
  await new Promise((r) => setTimeout(r, 1500));
  return created.id;
}

async function handleRunJob(message, originTabId) {
  const { jobId, provider, ticketUrl, authToken, promptFallback, originUrl } = message;
  const cfg = PROVIDER_CONFIG[provider];
  if (!cfg) {
    notifyTab(originTabId, {
      type: 'GERAKIN_BRIDGE_ERROR',
      jobId,
      error: `Penyedia AI tidak didukung: ${provider}`,
    });
    return;
  }

  try {
    saveBridgeState({ status: 'running', provider, message: `Mengambil prompt untuk ${cfg.name}...` });
    notifyTab(originTabId, {
      type: 'GERAKIN_BRIDGE_PROGRESS',
      jobId,
      stage: 'fetching_prompt',
      message: 'Mengambil prompt dari server Gerakin...',
    });

    const prompt = await resolvePrompt(ticketUrl, authToken, promptFallback, originUrl);

    notifyTab(originTabId, {
      type: 'GERAKIN_BRIDGE_PROGRESS',
      jobId,
      stage: 'opening_tab',
      message: `Membuka tab ${cfg.name}...`,
    });

    const aiTabId = await findOrOpenProviderTab(provider);

    await chrome.scripting.executeScript({
      target: { tabId: aiTabId },
      files: ['content-ai.js'],
    });

    notifyTab(originTabId, {
      type: 'GERAKIN_BRIDGE_PROGRESS',
      jobId,
      stage: 'sending_prompt',
      message: `Menempel & mengirim prompt ke ${cfg.name}...`,
    });

    const result = await new Promise((resolve, reject) => {
      chrome.tabs.sendMessage(
        aiTabId,
        {
          type: 'GERAKIN_AI_EXECUTE',
          jobId,
          provider,
          prompt,
        },
        (resp) => {
          const err = chrome.runtime.lastError;
          if (err) {
            reject(new Error(err.message || `Gagal berkomunikasi dengan tab ${cfg.name}.`));
            return;
          }
          if (!resp || !resp.ok) {
            reject(new Error((resp && resp.error) || `Gagal mendapatkan jawaban dari ${cfg.name}.`));
            return;
          }
          resolve(resp);
        }
      );
    });

    saveBridgeState({ status: 'success', provider, message: `Jawaban dari ${cfg.name} berhasil diterima.` });
    notifyTab(originTabId, {
      type: 'GERAKIN_BRIDGE_RESULT',
      jobId,
      provider,
      text: result.text,
    });

    if (originTabId) {
      await chrome.tabs.update(originTabId, { active: true }).catch(() => {});
    }
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Terjadi kesalahan di Gerakin Bridge.';
    saveBridgeState({ status: 'error', provider, message: errMsg });
    notifyTab(originTabId, {
      type: 'GERAKIN_BRIDGE_ERROR',
      jobId,
      provider,
      error: errMsg,
    });
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') return false;

  if (message.type === 'GERAKIN_BRIDGE_RUN') {
    const originTabId = sender.tab && sender.tab.id;
    sendResponse({ accepted: true });
    handleRunJob(message, originTabId);
    return false;
  }

  return false;
});
