import { ArrowLeftRight, Building2, Send, Wallet } from 'lucide-react';
import {
  ALL_ACTIONS,
  getOptionsFor,
  getProviderTheme,
  type ActionId,
  type Lang,
  type ProviderId,
} from '../config/rates';
import { getOptionLabel, TRANSLATIONS } from '../i18n/translations';
import { formatOptionRate } from '../utils/calculator';

interface ActionOptionsPanelProps {
  provider: ProviderId;
  action: ActionId;
  onActionChange: (action: ActionId) => void;
  optionId: string;
  onOptionChange: (optionId: string) => void;
  isDark: boolean;
  lang: Lang;
}

const ACTION_ICONS: Record<ActionId, typeof Wallet> = {
  cash_out: Wallet,
  send_money: Send,
  bank_transfer: Building2,
  npsb: ArrowLeftRight,
};

export function ActionOptionsPanel({
  provider,
  action,
  onActionChange,
  optionId,
  onOptionChange,
  isDark,
  lang,
}: ActionOptionsPanelProps) {
  const t = TRANSLATIONS[lang];
  const pTheme = getProviderTheme(provider, isDark);
  const options = getOptionsFor(provider, action);

  return (
    <section className="rounded-2xl bg-card border border-line p-4 shadow-2xs space-y-4">
      {/* Row 1: 4 Main Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="Action">
        {ALL_ACTIONS.map((aid) => {
          const active = action === aid;
          const Icon = ACTION_ICONS[aid];
          const isNeutralAction = aid === 'npsb';

          return (
            <button
              key={aid}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onActionChange(aid)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                active && isNeutralAction
                  ? 'border-neutral-btn bg-neutral-btn text-neutral-btn-text shadow-xs'
                  : active
                    ? 'shadow-xs'
                    : 'border-line bg-subtle text-ink-2 hover:border-line-strong hover:text-ink'
              }`}
              style={
                active && !isNeutralAction
                  ? {
                      borderColor: pTheme.border,
                      backgroundColor: pTheme.tint,
                      color: pTheme.text,
                    }
                  : undefined
              }
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{t.actions[aid]}</span>
            </button>
          );
        })}
      </div>

      {/* Row 2: Method Pills */}
      <div className="pt-3 border-t border-line space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {action !== 'npsb' && (
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ background: pTheme.stripe }}
                aria-hidden="true"
              />
            )}
            <span className="text-xs font-semibold text-ink">
              {action === 'npsb' ? t.npsbTitle : `${t.providers[provider]} · ${t.methodLabel}`}
            </span>
          </div>
          {action === 'npsb' && (
            <span className="text-[11px] text-ink-3 truncate">{t.npsbNote}</span>
          )}
        </div>

        <div
          className={`grid gap-2 ${
            options.length === 1
              ? 'grid-cols-1'
              : options.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-3'
          }`}
        >
          {options.map((opt) => {
            const active = optionId === opt.id;
            const label = getOptionLabel(lang, action === 'npsb' ? null : provider, action, opt.id);
            const rateLabel = formatOptionRate(opt, lang);

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onOptionChange(opt.id)}
                aria-pressed={active}
                className={`flex ${
                  options.length === 1
                    ? 'items-center justify-between'
                    : 'flex-col items-start justify-between'
                } rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                  active && action === 'npsb'
                    ? 'border-line-strong bg-pill shadow-xs'
                    : active
                      ? 'bg-pill shadow-xs'
                      : 'border-line bg-subtle hover:border-line-strong'
                }`}
                style={
                  active && action !== 'npsb'
                    ? {
                        borderColor: pTheme.border,
                        boxShadow: `0 0 0 1px ${pTheme.tint}`,
                      }
                    : undefined
                }
              >
                <span className={`text-xs font-semibold leading-tight ${active ? 'text-ink' : 'text-ink-2'}`}>
                  {label}
                </span>
                <span
                  className={`${
                    options.length === 1 ? '' : 'mt-1.5'
                  } inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums-tight ${
                    active && action === 'npsb'
                      ? 'bg-neutral-btn text-neutral-btn-text'
                      : !active
                        ? 'text-ink-3'
                        : ''
                  }`}
                  style={
                    active && action !== 'npsb'
                      ? { backgroundColor: pTheme.tint, color: pTheme.text }
                      : undefined
                  }
                >
                  {rateLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
