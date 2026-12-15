import { useLocale } from '@/lib/i18n';

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { locale, toggleLocale, t } = useLocale();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={t('Ganti bahasa ke English', 'Switch language to Bahasa Indonesia')}
      title={t('Ganti bahasa (ID / EN)', 'Switch language (ID / EN)')}
      className={`inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent px-2.5 text-xs font-semibold tracking-wider text-[var(--website-muted)] outline-none transition-colors hover:bg-[var(--website-subtle-hover)] hover:text-[var(--website-ink)] focus-visible:outline-none ${className}`.trim()}
    >
      {locale.toUpperCase()}
    </button>
  );
}
