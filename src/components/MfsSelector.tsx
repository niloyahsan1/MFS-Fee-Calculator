import { ArrowRight } from 'lucide-react';
import {
  ALL_PROVIDERS,
  getLowestCashOutRate,
  getProviderTheme,
  type Lang,
  type ProviderId,
} from '../config/rates';
import { TRANSLATIONS } from '../i18n/translations';
import { formatRatePercent } from '../utils/calculator';

interface MfsSelectorProps {
  lang: Lang;
  isDark: boolean;
  onSelectProvider: (provider: ProviderId) => void;
  onOpenCompare: () => void;
}

export function MfsSelector({
  lang,
  isDark,
  onSelectProvider,
  onOpenCompare,
}: MfsSelectorProps) {
  const t = TRANSLATIONS[lang];

  return (
    <section className="py-4 sm:py-8 lg:py-12 space-y-6 sm:space-y-8">
      <div className="text-center max-w-lg mx-auto space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          {t.picker.heading}
        </h2>
        <p className="text-sm sm:text-base text-ink-2 leading-relaxed">{t.picker.subheading}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {ALL_PROVIDERS.map((pid) => {
          const pTheme = getProviderTheme(pid, isDark);
          const lowestRate = getLowestCashOutRate(pid);

          return (
            <button
              key={pid}
              type="button"
              onClick={() => onSelectProvider(pid)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-card border border-line hover:border-line-strong p-4 sm:p-5 text-left shadow-2xs transition-all hover:shadow-md hover:-translate-y-0.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-line-strong"
            >
              <span
                className="absolute inset-x-0 top-0 h-1.5 opacity-90 group-hover:opacity-100 transition-opacity"
                style={{ background: pTheme.stripe }}
                aria-hidden="true"
              />

              <div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ background: pTheme.stripe }}
                    aria-hidden="true"
                  />
                  <span
                    className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums-tight"
                    style={{ backgroundColor: pTheme.tint, color: pTheme.text }}
                  >
                    {t.picker.fromRate} {formatRatePercent(lowestRate, lang)}
                  </span>
                </div>

                <div className="mt-4 text-lg sm:text-xl font-bold text-ink leading-tight">
                  {t.providers[pid]}
                </div>
                <p className="mt-1 text-xs text-ink-3">{t.picker.actionsSummary}</p>
              </div>

              <div
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold transition-transform group-hover:translate-x-0.5"
                style={{ color: pTheme.text }}
              >
                <span>{t.picker.openLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onOpenCompare}
        className="group w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-line bg-card hover:border-line-strong p-4 sm:p-5 text-left shadow-2xs transition-all hover:shadow-md cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-line-strong"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex items-center -space-x-1.5 shrink-0" aria-hidden="true">
            {ALL_PROVIDERS.map((pid) => {
              const pTheme = getProviderTheme(pid, isDark);
              return (
                <span
                  key={pid}
                  className="h-5 w-5 rounded-full ring-2 ring-card"
                  style={{ background: pTheme.stripe }}
                />
              );
            })}
          </div>
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-bold text-ink leading-tight">
              {t.picker.compareCardTitle}
            </div>
            <p className="mt-0.5 text-xs text-ink-3">{t.picker.compareCardSub}</p>
          </div>
        </div>

        <span className="inline-flex items-center justify-center gap-1.5 shrink-0 rounded-xl bg-neutral-btn hover:bg-neutral-btn-hover text-neutral-btn-text px-4 py-2 text-xs sm:text-sm font-semibold transition-all group-hover:translate-x-0.5">
          <span>{t.viewTabs.compare}</span>
          <ArrowRight className="h-4 w-4" />
        </span>
      </button>
    </section>
  );
}
