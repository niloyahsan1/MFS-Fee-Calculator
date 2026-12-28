import { useEffect, useState, type ReactNode } from 'react';
import { AlertTriangle, Check, Copy } from 'lucide-react';
import {
  ALL_ACTIONS,
  ALL_PROVIDERS,
  getProviderTheme,
  type ActionId,
  type Lang,
  type ProviderId,
} from '../config/rates';
import { getOptionLabel, TRANSLATIONS } from '../i18n/translations';
import {
  buildCopyText,
  calculateActionComparison,
  formatOptionRate,
  formatTaka,
} from '../utils/calculator';
import { copyToClipboard } from '../utils/clipboard';

interface CompareViewProps {
  amount: number;
  action: ActionId;
  onActionChange: (action: ActionId) => void;
  amountInputSlot: ReactNode;
  isDark: boolean;
  lang: Lang;
}

const PROVIDER_FILTERS: Array<'all' | ProviderId> = ['all', ...ALL_PROVIDERS];

export function CompareView({
  amount,
  action,
  onActionChange,
  amountInputSlot,
  isDark,
  lang,
}: CompareViewProps) {
  const t = TRANSLATIONS[lang];
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [providerFilter, setProviderFilter] = useState<'all' | ProviderId>('all');

  const rows = calculateActionComparison(amount, action);
  const visibleRows =
    action === 'npsb' || providerFilter === 'all'
      ? rows
      : rows.filter((row) => row.provider === providerFilter);

  useEffect(() => {
    setCopiedKey(null);
  }, [amount, action, providerFilter, lang]);

  const handleCopyRow = async (key: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const handleCopyAll = async () => {
    if (amount <= 0) return;
    const text = buildCopyText({
      mode: 'compare',
      lang,
      action,
      amount,
      rows: visibleRows,
    });
    await handleCopyRow('__all__', text);
  };

  return (
    <section className="space-y-4">
      {/* Side-by-side top row: AmountInput + Action/Provider filters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6">{amountInputSlot}</div>

        <div className="lg:col-span-6 rounded-2xl bg-card border border-line p-4 shadow-2xs flex flex-col justify-between gap-3">
          {/* Action tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="group" aria-label="Action">
            {ALL_ACTIONS.map((aid) => {
              const active = action === aid;
              return (
                <button
                  key={aid}
                  type="button"
                  onClick={() => onActionChange(aid)}
                  aria-pressed={active}
                  className={`rounded-xl border px-2 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-neutral-btn bg-neutral-btn text-neutral-btn-text'
                      : 'border-line bg-subtle text-ink-2 hover:border-line-strong hover:text-ink'
                  }`}
                >
                  {t.actions[aid]}
                </button>
              );
            })}
          </div>

          {/* Bottom row: Provider filters (except NPSB) + Copy List */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
            {action !== 'npsb' ? (
              <div
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
                role="group"
                aria-label={t.providerLabel}
              >
                {PROVIDER_FILTERS.map((filterId) => {
                  const active = providerFilter === filterId;
                  const pTheme =
                    filterId === 'all' ? null : getProviderTheme(filterId, isDark);
                  return (
                    <button
                      key={filterId}
                      type="button"
                      onClick={() => setProviderFilter(filterId)}
                      aria-pressed={active}
                      className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        active && !pTheme
                          ? 'border-neutral-btn bg-neutral-btn text-neutral-btn-text'
                          : active
                            ? 'shadow-2xs'
                            : 'border-line bg-subtle text-ink-2 hover:border-line-strong hover:text-ink'
                      }`}
                      style={
                        active && pTheme
                          ? {
                              borderColor: pTheme.border,
                              color: pTheme.text,
                              backgroundColor: pTheme.tint,
                            }
                          : undefined
                      }
                    >
                      {pTheme && (
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ background: pTheme.stripe }}
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {filterId === 'all' ? t.compare.allProviders : t.providers[filterId]}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="text-[11px] font-medium text-ink-3">{t.npsbNote}</span>
            )}

            {amount > 0 && (
              <button
                type="button"
                onClick={handleCopyAll}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold shadow-2xs transition-all cursor-pointer active:scale-[0.98] ${
                  copiedKey === '__all__'
                    ? 'bg-[#2a7f5b] text-white'
                    : 'bg-neutral-btn hover:bg-neutral-btn-hover text-neutral-btn-text'
                }`}
              >
                {copiedKey === '__all__' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === '__all__' ? t.results.copied : t.results.copyAll}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="text-[11px] font-medium text-ink-3 px-1">
        {action === 'npsb' ? t.compare.npsbSubtitle : t.compare.sortedSubtitle}
      </p>

      {/* 2-column side-by-side cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
        {visibleRows.map((row) => {
          const key = `${row.provider ?? 'npsb'}:${row.optionId}`;
          const pTheme = row.provider ? getProviderTheme(row.provider, isDark) : null;
          const optLabel = getOptionLabel(lang, row.provider, row.action, row.optionId);
          const isCopied = copiedKey === key;

          const rowShare =
            amount > 0
              ? buildCopyText({
                  mode: 'single',
                  lang,
                  provider: row.provider,
                  action: row.action,
                  direction: 'exact',
                  result: row,
                })
              : '';

          const feeLabel =
            row.fee === 0 && amount > 0
              ? t.results.free
              : formatTaka(row.fee, lang, { decimals: 2 });

          return (
            <div
              key={key}
              className={`rounded-2xl bg-card border p-3.5 shadow-2xs transition-colors flex flex-col justify-between ${
                row.isCheapest ? 'border-cheapest-border' : 'border-line'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {row.provider && pTheme && (
                      <>
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ background: pTheme.stripe }}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-bold text-ink">
                          {t.providers[row.provider]}
                        </span>
                      </>
                    )}
                    <span className={`text-sm ${row.provider ? 'font-medium text-ink-2' : 'font-bold text-ink'}`}>
                      {optLabel}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums-tight ${
                        !pTheme ? 'bg-track text-ink' : ''
                      }`}
                      style={
                        pTheme ? { backgroundColor: pTheme.tint, color: pTheme.text } : undefined
                      }
                    >
                      {formatOptionRate(row.option, lang)}
                    </span>
                  </div>

                  {(row.isCheapest || (amount > 0 && row.savingsVsHighest > 0)) && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {row.isCheapest && (
                        <span className="inline-flex items-center rounded-full bg-cheapest-bg border border-cheapest-border/50 px-2 py-0.5 text-[10px] font-bold text-cheapest-text">
                          {t.compare.cheapest}
                        </span>
                      )}
                      {amount > 0 && row.savingsVsHighest > 0 && (
                        <span className="inline-flex items-center rounded-full bg-cheapest-bg px-2 py-0.5 text-[10px] font-semibold text-cheapest-text tabular-nums-tight">
                          {t.compare.save} {formatTaka(row.savingsVsHighest, lang, { decimals: 2 })}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-2 shrink-0">
                  <div className="text-right">
                    <div className="text-[10px] font-medium text-ink-3">{t.compare.fee}</div>
                    <div className="text-sm sm:text-base font-bold text-ink tabular-nums-tight leading-tight">
                      {feeLabel}
                    </div>
                    <div className="text-[11px] text-ink-3 tabular-nums-tight mt-0.5">
                      {t.compare.total}: {formatTaka(row.totalDeducted, lang, { decimals: 2 })}
                    </div>
                  </div>

                  {amount > 0 && (
                    <button
                      type="button"
                      onClick={() => handleCopyRow(key, rowShare)}
                      aria-label={t.compare.copyRowAria}
                      className={`mt-1 h-8 w-8 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                        isCopied
                          ? 'border-cheapest-border bg-cheapest-bg text-cheapest-text'
                          : 'border-line bg-subtle text-ink-2 hover:text-ink hover:border-line-strong'
                      }`}
                    >
                      {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>
              </div>

              {row.warnings.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {row.warnings.map((w) => (
                    <span
                      key={`${w.type}-${w.limit}`}
                      className="inline-flex items-center gap-1 rounded-md bg-warn-bg border border-warn-border px-2 py-0.5 text-[10px] font-medium text-warn-text"
                    >
                      <AlertTriangle className="h-3 w-3 shrink-0" />
                      <span>
                        {w.type === 'below_min' ? t.warnings.belowMin : t.warnings.aboveMax}{' '}
                        {formatTaka(w.limit, lang, { decimals: 0 })}
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
