import { useState } from 'react';
import { X } from 'lucide-react';
import {
  getProviderTheme,
  RATES,
  type Direction,
  type Lang,
  type ProviderId,
  type ViewTab,
} from '../config/rates';
import { TRANSLATIONS } from '../i18n/translations';
import { formatTaka, localizeDigits, normalizeDigits } from '../utils/calculator';

interface AmountInputProps {
  rawValue: string;
  numericValue: number;
  onRawChange: (value: string) => void;
  viewTab: ViewTab;
  direction: Direction;
  onDirectionChange?: (dir: Direction) => void;
  provider: ProviderId;
  isDark: boolean;
  lang: Lang;
}

export function AmountInput({
  rawValue,
  numericValue,
  onRawChange,
  viewTab,
  direction,
  onDirectionChange,
  provider,
  isDark,
  lang,
}: AmountInputProps) {
  const t = TRANSLATIONS[lang];
  const [focused, setFocused] = useState(false);

  const label =
    viewTab === 'compare'
      ? t.input.compareLabel
      : direction === 'exact'
        ? t.input.exactLabel
        : t.input.fromBalanceLabel;

  const pTheme = viewTab === 'compare' ? null : getProviderTheme(provider, isDark);

  return (
    <section className="h-full rounded-2xl bg-card border border-line p-4 shadow-2xs flex flex-col justify-center">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <label htmlFor="amount-input" className="text-xs sm:text-sm font-medium text-ink-2">
          {label}
        </label>

        {viewTab === 'calculate' && onDirectionChange && (
          <div
            className="inline-flex items-center rounded-lg bg-track p-0.5 border border-line"
            role="group"
            aria-label="Calculation direction"
          >
            {(['exact', 'from_balance'] as Direction[]).map((dir) => {
              const active = direction === dir;
              return (
                <button
                  key={dir}
                  type="button"
                  onClick={() => onDirectionChange(dir)}
                  aria-pressed={active}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'bg-pill text-ink shadow-2xs' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {t.directions[dir]}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div
        className="flex items-center gap-2 rounded-xl border border-line bg-subtle px-3.5 py-2 transition-all"
        style={
          focused
            ? pTheme
              ? { borderColor: pTheme.border, boxShadow: `0 0 0 3px ${pTheme.tint}` }
              : { borderColor: 'var(--border-strong)', boxShadow: '0 0 0 3px rgba(120,120,130,0.16)' }
            : undefined
        }
      >
        <span
          className="text-2xl sm:text-3xl font-bold text-ink-3 select-none leading-none"
          aria-hidden="true"
        >
          ৳
        </span>
        <input
          id="amount-input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={localizeDigits(rawValue, lang)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onRawChange(normalizeDigits(e.target.value))}
          placeholder={t.input.placeholder}
          className="w-full bg-transparent text-2xl sm:text-3xl font-bold tracking-tight text-ink placeholder:text-ink-3/50 focus:outline-none tabular-nums-tight"
        />
        {rawValue.length > 0 && (
          <button
            type="button"
            onClick={() => onRawChange('')}
            aria-label={t.input.clearAria}
            className="h-8 w-8 shrink-0 inline-flex items-center justify-center rounded-lg text-ink-3 hover:text-ink hover:bg-track transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap">
        {RATES.quickAmounts.map((chip) => {
          const isSelected = numericValue === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => onRawChange(String(chip))}
              className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums-tight transition-colors cursor-pointer ${
                isSelected && !pTheme
                  ? 'border-neutral-btn bg-neutral-btn text-neutral-btn-text'
                  : isSelected
                    ? 'shadow-2xs'
                    : 'border-line bg-subtle text-ink-2 hover:border-line-strong hover:text-ink'
              }`}
              style={
                isSelected && pTheme
                  ? {
                      borderColor: pTheme.border,
                      backgroundColor: pTheme.tint,
                      color: pTheme.text,
                    }
                  : undefined
              }
            >
              {formatTaka(chip, lang, { decimals: 0 })}
            </button>
          );
        })}
      </div>
    </section>
  );
}
