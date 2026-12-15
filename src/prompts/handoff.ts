export type AiProviderChoice = 'claude' | 'chatgpt' | 'gemini' | 'deepseek' | 'grok';
export type SendMethod = 'prompt' | 'link' | 'file';

export const AI_PROVIDERS: Array<{ id: AiProviderChoice; label: string; hint?: string; url: string }> = [
  { id: 'claude', label: 'Claude', hint: 'Paling cocok', url: 'https://claude.ai/new' },
  { id: 'chatgpt', label: 'ChatGPT', url: 'https://chatgpt.com/' },
  { id: 'gemini', label: 'Gemini', url: 'https://gemini.google.com/app' },
  { id: 'deepseek', label: 'DeepSeek', url: 'https://chat.deepseek.com/' },
  { id: 'grok', label: 'Grok', url: 'https://grok.com/' },
];

export function copyToClipboardSync(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.top = '0';
  ta.style.left = '-9999px';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  ta.setSelectionRange(0, text.length);
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    ta.remove();
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyToClipboardSync(text);
  }
}

export function downloadPromptFile(prompt: string, filename = 'perintah-gerakin.md') {
  const blob = new Blob([prompt], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function openAiHandoff(params: {
  provider: AiProviderChoice;
  method: SendMethod;
  prompt: string;
  sharePromptFn?: (prompt: string) => Promise<string>;
}): Promise<{ message: string }> {
  const { provider, method, prompt, sharePromptFn } = params;
  const info = AI_PROVIDERS.find((p) => p.id === provider) || AI_PROVIDERS[0];

  if (method === 'file') {
    downloadPromptFile(prompt);
    window.open(info.url, '_blank', 'noopener,noreferrer');
    return { message: `File perintah-gerakin.md diunduh. Lampirkan ke ${info.label}.` };
  }

  let effectivePrompt = prompt;
  if (method === 'link' && provider !== 'gemini' && sharePromptFn) {
    const linkUrl = await sharePromptFn(prompt);
    effectivePrompt = `Buka link ini dan kerjakan SELURUH perintah di dalamnya persis seperti yang diminta (jangan diringkas, jangan bertanya dulu): ${linkUrl}`;
  }

  const copied = await copyToClipboard(effectivePrompt);
  const copyError = 'Prompt gagal disalin. Periksa izin clipboard atau pilih metode file.';

  if (provider === 'claude') {
    const encoded = encodeURIComponent(effectivePrompt);
    const fullUrl = `https://claude.ai/new?q=${encoded}`;
    if (fullUrl.length <= 60000) {
      window.open(fullUrl, '_blank', 'noopener,noreferrer');
      return { message: 'Membuka Claude dengan perintah terisi otomatis.' };
    }
    if (!copied) throw new Error(copyError);
    window.open('https://claude.ai/new', '_blank', 'noopener,noreferrer');
    return { message: 'Prompt disalin! Tempel (Ctrl+V) di Claude. Jika muncul sebagai lampiran, itu normal.' };
  }

  if (provider === 'chatgpt') {
    const encoded = encodeURIComponent(effectivePrompt);
    const fullUrl = `https://chatgpt.com/?q=${encoded}`;
    if (fullUrl.length <= 12000) {
      window.open(fullUrl, '_blank', 'noopener,noreferrer');
      return { message: 'Membuka ChatGPT dengan perintah terisi otomatis.' };
    }
  }

  if (!copied) throw new Error(copyError);
  window.open(info.url, '_blank', 'noopener,noreferrer');
  return { message: `Prompt disalin otomatis! Tempel (Ctrl+V) di ${info.label}.` };
}
