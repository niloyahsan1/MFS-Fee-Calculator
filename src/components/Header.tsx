import { Moon, Sun } from 'lucide-react';
import type { Lang } from '../config/rates';
import { TRANSLATIONS } from '../i18n/translations';

interface HeaderProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onGoHome: () => void;
}

export function Header({ lang, onLangChange, isDark, onToggleTheme, onGoHome }: HeaderProps) {
  const t = TRANSLATIONS[lang];

  return (
    <header className="flex items-center justify-between gap-3 pt-1 pb-4">
      <button
        type="button"
        onClick={onGoHome}
        className="group flex items-center gap-3 min-w-0 text-left rounded-xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-line-strong"
        aria-label={t.appTitle}
      >
        <div
          className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center bg-[#0F766E] text-[#FAF8F4] font-bold text-xl shadow-sm select-none transition-transform group-hover:scale-105 group-active:scale-95"
          aria-hidden="true"
        >
          ৳
        </div>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-ink truncate leading-tight group-hover:opacity-85 transition-opacity">
            {t.appTitle}
          </h1>
          <p className="text-xs text-ink-3 truncate leading-snug">{t.appSubtitle}</p>
        </div>
      </button>

      <div className="flex items-center gap-2 shrink-0">
        <div
          className="inline-flex items-center rounded-xl border border-line bg-card p-0.5 text-xs font-semibold shadow-2xs"
          role="group"
          aria-label="Language"
        >
          <button
            type="button"
            onClick={() => onLangChange('en')}
            className={`px-2.5 py-1.5 rounded-[10px] transition-colors cursor-pointer ${
              lang === 'en'
                ? 'bg-neutral-btn text-neutral-btn-text'
                : 'text-ink-2 hover:text-ink'
            }`}
            aria-pressed={lang === 'en'}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onLangChange('bn')}
            className={`px-2.5 py-1.5 rounded-[10px] transition-colors cursor-pointer ${
              lang === 'bn'
                ? 'bg-neutral-btn text-neutral-btn-text'
                : 'text-ink-2 hover:text-ink'
            }`}
            aria-pressed={lang === 'bn'}
          >
            বাংলা
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={t.themeToggleAria}
          className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-line bg-card text-ink-2 hover:text-ink hover:border-line-strong transition-colors cursor-pointer shadow-2xs"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
