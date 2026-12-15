(() => {
  if (window.__gerakinBridgeContentLoaded) return;
  window.__gerakinBridgeContentLoaded = true;

  const BRIDGE_VERSION = '1.0.0';
  const PROVIDERS = ['claude', 'chatgpt', 'gemini'];

  function postToPage(payload) {
    window.postMessage(
      {
        source: 'gerakin-bridge',
        ...payload,
      },
      '*'
    );
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    const data = event.data;
    if (!data || data.source !== 'gerakin-app' || typeof data.type !== 'string') return;

    if (data.type === 'GERAKIN_BRIDGE_PING') {
      postToPage({
        type: 'GERAKIN_BRIDGE_READY',
        version: BRIDGE_VERSION,
        providers: PROVIDERS,
      });
      return;
    }

    if (data.type === 'GERAKIN_BRIDGE_RUN') {
      const { jobId, provider, ticketUrl, authToken, promptFallback } = data;
      try {
        chrome.runtime.sendMessage(
          {
            type: 'GERAKIN_BRIDGE_RUN',
            jobId,
            provider,
            ticketUrl,
            authToken,
            promptFallback,
            originUrl: window.location.origin,
          },
          (resp) => {
            const err = chrome.runtime.lastError;
            if (err) {
              postToPage({
                type: 'GERAKIN_BRIDGE_ERROR',
                jobId,
                error: err.message || 'Gagal menghubungi background Gerakin Bridge.',
              });
            } else if (resp && resp.error) {
              postToPage({
                type: 'GERAKIN_BRIDGE_ERROR',
                jobId,
                error: resp.error,
              });
            }
          }
        );
      } catch (err) {
        postToPage({
          type: 'GERAKIN_BRIDGE_ERROR',
          jobId,
          error: err instanceof Error ? err.message : 'Ekstensi Gerakin Bridge tidak merespons.',
        });
      }
    }
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (!message || typeof message.type !== 'string') return;
    if (
      message.type === 'GERAKIN_BRIDGE_PROGRESS' ||
      message.type === 'GERAKIN_BRIDGE_RESULT' ||
      message.type === 'GERAKIN_BRIDGE_ERROR'
    ) {
      postToPage(message);
    }
  });

  postToPage({
    type: 'GERAKIN_BRIDGE_READY',
    version: BRIDGE_VERSION,
    providers: PROVIDERS,
  });
})();
