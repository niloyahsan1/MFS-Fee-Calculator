import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Copy } from 'lucide-react';
import {
  getProviderTheme,
  type ActionId,
  type Direction,
  type Lang,
  type ProviderId,
} from '../config/rates';
import { TRANSLATIONS } from '../i18n/translations';
import {
  buildCopyText,
  formatOptionRate,
  formatTaka,
  type FeeCalcResult,
  type LimitWarning,
} from '../utils/calculator';
import { copyToClipboard } from '../utils/clipboard';

interface ResultCardProps {
  provider: ProviderId;
  action: ActionId;
  direction: Direction;
  isDark: boolean;
  lang: Lang;
  result: FeeCalcResult;
  warnings: LimitWarning[];
}

export function ResultCard({
  provider,
  action,
  direction,
  isDark,
  lang,
  result,
  warnings,
}: ResultCardProps) {
  const t = TRANSLATIONS[lang];
  const isNpsb = action === 'npsb';
  const pTheme = getProviderTheme(provider, isDark);
  const [copied, setCopied] = useState(false);

  const hasValue = result.inputAmount > 0;
  const shareText =
    hasValue && !result.insufficientBalance
      ? buildCopyText({
          mode: 'single',
          lang,
          provider: isNpsb ? null : provider,
          action,
          direction,
          result,
        })
      : '';

  useEffect(() => {
    setCopied(false);
  }, [shareText]);

  const handleCopy = async () => {
    if (!shareText) return;
    const ok = await copyToClipboard(shareText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const heroValue =
    direction === 'exact'
      ? formatTaka(result.totalDeducted, lang, { decimals: 2 })
      : !result.insufficientBalance
        ? formatTaka(result.mainAmount, lang, { decimals: action === 'cash_out' ? 0 : 2 })
        : formatTaka(0, lang, { decimals: 2 });

  const feeDisplay =
    result.fee === 0 && hasValue && !result.insufficientBalance
      ? `${formatTaka(0, lang, { decimals: 2 })} (${t.results.free})`
      : formatTaka(result.fee, lang, { decimals: 2 });

  return (
    <section className="rounded-2xl bg-card border border-line p-4 sm:p-5 shadow-2xs space-y-4">
      {warnings.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="status" aria-live="polite">
          {warnings.map((w) => (
            <span
              key={`${w.type}-${w.limit}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-warn-bg border border-warn-border px-2.5 py-1 text-[11px] font-medium text-warn-text"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>
                {w.type === 'below_min' ? t.warnings.belowMin : t.warnings.aboveMax}{' '}
                {formatTaka(w.limit, lang, { decimals: 0 })}
              </span>
            </span>
          ))}
        </div>
      )}

      {/* Hero Readout */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-ink-3">
            {direction === 'exact' ? t.results.totalDeducted : t.results.maxAmount}
          </div>
          <div
            className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-ink tabular-nums-tight leading-none"
            data-testid="hero-amount"
          >
            {heroValue}
          </div>
          {!hasValue && <p className="mt-1.5 text-[11px] text-ink-3">{t.results.zeroPrompt}</p>}
        </div>

        <span
          className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold tabular-nums-tight ${
            isNpsb ? 'bg-track text-ink' : ''
          }`}
          style={!isNpsb ? { backgroundColor: pTheme.tint, color: pTheme.text } : undefined}
        >
          {formatOptionRate(result.option, lang)}
        </span>
      </div>

      {result.insufficientBalance && (
        <div
          className="rounded-xl bg-warn-bg border border-warn-border px-3 py-2 text-xs font-medium text-warn-text"
          role="alert"
        >
          {t.results.insufficientBalance}
        </div>
      )}

      {/* Minimal 2–3 row breakdown */}
      <div className="rounded-xl bg-subtle border border-line divide-y divide-line text-sm">
        {direction === 'exact' ? (
          <>
            <Row
              label={t.results.amount}
              value={formatTaka(result.mainAmount, lang, { decimals: 2 })}
            />
            <Row label={t.results.fee} value={feeDisplay} highlight />
          </>
        ) : (
          <>
            <Row
              label={t.results.startingBalance}
              value={formatTaka(result.inputAmount, lang, { decimals: 2 })}
            />
            <Row label={t.results.fee} value={feeDisplay} highlight />
            <Row
              label={t.results.leftover}
              value={formatTaka(result.leftover, lang, { decimals: 2 })}
              muted
            />
          </>
        )}
      </div>

      {shareText && (
        <button
          type="button"
          onClick={handleCopy}
          className={`w-full flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-sm font-semibold shadow-sm transition-all cursor-pointer active:scale-[0.99] ${
            copied
              ? 'bg-[#2a7f5b] text-white'
              : isNpsb
                ? 'bg-neutral-btn hover:bg-neutral-btn-hover text-neutral-btn-text'
                : ''
          }`}
          style={
            !copied && !isNpsb
              ? { background: pTheme.buttonBg, color: pTheme.buttonText }
              : undefined
          }
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copied ? t.results.copied : t.results.copy}</span>
        </button>
      )}
    </section>
  );
}

function Row({
  label,
  value,
  highlight = false,
  muted = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
      <span className={`text-xs sm:text-sm ${muted ? 'text-ink-3' : 'text-ink-2'}`}>{label}</span>
      <span
        className={`text-xs sm:text-sm tabular-nums-tight ${
          highlight ? 'font-bold text-ink' : muted ? 'font-medium text-ink-2' : 'font-semibold text-ink'
        }`}
      >
        {value}
      </span>
    </div>
  );
}
