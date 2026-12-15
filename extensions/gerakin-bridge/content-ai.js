(() => {
  if (window.__gerakinAiAdapterLoaded) return;
  window.__gerakinAiAdapterLoaded = true;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function detectProvider() {
    const host = window.location.hostname;
    if (host.includes('claude.ai')) return 'claude';
    if (host.includes('chatgpt.com')) return 'chatgpt';
    if (host.includes('gemini.google.com')) return 'gemini';
    return 'unknown';
  }

  const ADAPTERS = {
    claude: {
      inputSelectors: [
        'div.ProseMirror[contenteditable="true"]',
        'div[contenteditable="true"][data-placeholder]',
        'div[contenteditable="true"]',
      ],
      sendSelectors: [
        'button[aria-label*="Send"]',
        'button[aria-label*="Kirim"]',
        'button[type="submit"]',
      ],
      stopSelectors: [
        'button[aria-label*="Stop"]',
        'button[aria-label*="Hentikan"]',
      ],
      responseSelectors: [
        '[data-is-streaming]',
        '.font-claude-response',
        '.font-claude-message',
        '[data-testid="assistant-message"]',
      ],
    },
    chatgpt: {
      inputSelectors: [
        '#prompt-textarea',
        'div.ProseMirror[contenteditable="true"]',
        'textarea[data-id="root"]',
        'div[contenteditable="true"]',
      ],
      sendSelectors: [
        'button[data-testid="send-button"]',
        'button[aria-label*="Send"]',
        'button[aria-label*="Kirim"]',
      ],
      stopSelectors: [
        'button[data-testid="stop-button"]',
        'button[aria-label*="Stop"]',
      ],
      responseSelectors: [
        '[data-message-author-role="assistant"] .markdown',
        '[data-message-author-role="assistant"]',
        'article[data-testid^="conversation-turn-"] .markdown',
      ],
    },
    gemini: {
      inputSelectors: [
        'rich-textarea .ql-editor[contenteditable="true"]',
        'div.ql-editor[contenteditable="true"]',
        'div[contenteditable="true"][role="textbox"]',
        'div[contenteditable="true"]',
      ],
      sendSelectors: [
        'button.send-button',
        'button[aria-label*="Send"]',
        'button[aria-label*="Kirim"]',
      ],
      stopSelectors: [
        'button[aria-label*="Stop"]',
        'button[aria-label*="Hentikan"]',
        '.stop-icon',
      ],
      responseSelectors: [
        'model-response .markdown',
        'model-response .model-response-text',
        'model-response',
        '.response-content',
      ],
    },
  };

  function isVisible(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function queryFirst(selectors) {
    for (const sel of selectors) {
      const nodes = Array.from(document.querySelectorAll(sel));
      const found = nodes.find((n) => isVisible(n));
      if (found) return found;
    }
    return null;
  }

  function queryAllResponses(selectors) {
    for (const sel of selectors) {
      const nodes = Array.from(document.querySelectorAll(sel)).filter((n) => isVisible(n));
      if (nodes.length > 0) return nodes;
    }
    return [];
  }

  async function waitForInput(adapter, timeoutMs = 15000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const el = queryFirst(adapter.inputSelectors);
      if (el) return el;
      await sleep(300);
    }
    throw new Error('Kolom input chat AI tidak ditemukan. Pastikan kamu sudah login di tab AI.');
  }

  function setInputPrompt(el, prompt) {
    el.focus();
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      const proto = Object.getPrototypeOf(el);
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (setter) setter.call(el, prompt);
      else el.value = prompt;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }

    const selection = window.getSelection();
    if (selection) {
      const range = document.createRange();
      range.selectNodeContents(el);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    let inserted = false;
    try {
      inserted = document.execCommand('insertText', false, prompt);
    } catch {
      inserted = false;
    }

    if (!inserted || !(el.textContent || '').trim()) {
      el.textContent = prompt;
      el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: prompt }));
    }
  }

  async function clickSend(adapter, inputEl) {
    for (let attempt = 0; attempt < 15; attempt++) {
      const btn = queryFirst(adapter.sendSelectors);
      if (btn && !btn.disabled && btn.getAttribute('aria-disabled') !== 'true') {
        btn.click();
        return;
      }
      await sleep(200);
    }
    inputEl.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true })
    );
  }

  function isGenerating(adapter) {
    const stopBtn = queryFirst(adapter.stopSelectors);
    if (stopBtn) return true;
    const streaming = document.querySelector('[data-is-streaming="true"]');
    return Boolean(streaming);
  }

  function extractText(node) {
    if (!node) return '';
    return (node.innerText || node.textContent || '').trim();
  }

  function waitForStableResponse(adapter, prevCount, prevLastText, timeoutMs = 180000) {
    return new Promise((resolve, reject) => {
      let lastText = '';
      let lastChangedAt = Date.now();
      let started = false;
      let settled = false;

      const finish = (fn, val) => {
        if (settled) return;
        settled = true;
        observer.disconnect();
        clearInterval(ticker);
        clearTimeout(hardTimeout);
        fn(val);
      };

      const check = () => {
        const nodes = queryAllResponses(adapter.responseSelectors);
        const latestNode = nodes[nodes.length - 1];
        const currentText = extractText(latestNode);
        const generating = isGenerating(adapter);

        if (nodes.length > prevCount || (currentText && currentText !== prevLastText)) {
          started = true;
        }

        if (started && currentText !== lastText) {
          lastText = currentText;
          lastChangedAt = Date.now();
        }

        if (started && !generating && lastText.length > 0 && Date.now() - lastChangedAt >= 1800) {
          finish(resolve, lastText);
        }
      };

      const observer = new MutationObserver(() => check());
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
      });

      const ticker = setInterval(check, 500);
      const hardTimeout = setTimeout(() => {
        if (lastText.length > 0) {
          finish(resolve, lastText);
        } else {
          finish(reject, new Error('Waktu tunggu jawaban AI habis (180 detik).'));
        }
      }, timeoutMs);
    });
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || message.type !== 'GERAKIN_AI_EXECUTE') return false;

    (async () => {
      try {
        const provider = message.provider || detectProvider();
        const adapter = ADAPTERS[provider];
        if (!adapter) {
          sendResponse({ ok: false, error: `Adapter tidak tersedia untuk ${provider}.` });
          return;
        }

        const beforeNodes = queryAllResponses(adapter.responseSelectors);
        const prevCount = beforeNodes.length;
        const prevLastText = extractText(beforeNodes[beforeNodes.length - 1]);

        const inputEl = await waitForInput(adapter);
        setInputPrompt(inputEl, message.prompt);
        await sleep(300);
        await clickSend(adapter, inputEl);

        const text = await waitForStableResponse(adapter, prevCount, prevLastText);
        sendResponse({ ok: true, text });
      } catch (err) {
        sendResponse({
          ok: false,
          error: err instanceof Error ? err.message : 'Gagal menjalankan prompt di tab AI.',
        });
      }
    })();

    return true;
  });
})();
