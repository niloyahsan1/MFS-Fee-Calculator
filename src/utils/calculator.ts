import {
  ALL_PROVIDERS,
  RATES,
  type ActionId,
  type Direction,
  type FeeOption,
  type Lang,
  type ProviderId,
} from '../config/rates';
import { getOptionLabel, TRANSLATIONS } from '../i18n/translations';

export interface LimitWarning {
  type: 'below_min' | 'above_max';
  limit: number;
}

export interface FeeCalcInput {
  amount: number;
  direction: Direction;
  action: ActionId;
  option: FeeOption;
}

export interface FeeCalcResult {
  inputAmount: number;
  mainAmount: number;
  fee: number;
  totalDeducted: number;
  leftover: number;
  insufficientBalance: boolean;
  option: FeeOption;
}

export interface ComparisonRow extends FeeCalcResult {
  provider: ProviderId | null;
  action: ActionId;
  optionId: string;
  savingsVsHighest: number;
  isCheapest: boolean;
  warnings: LimitWarning[];
}

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

/**
 * Round to 2 decimal places while eliminating IEEE-754 drift (e.g. 184.9999999 -> 185).
 */
export function round2(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  const scaled = Number((value * 100).toFixed(6));
  const rounded = Math.round(scaled) / 100;
  return rounded <= 0 ? 0 : rounded;
}

/**
 * Convert Bangla digits (০-৯) to ASCII digits (0-9).
 */
export function normalizeDigits(text: string): string {
  return text.replace(/[০-৯]/g, (digit) => String(BANGLA_DIGITS.indexOf(digit)));
}

/**
 * Parse English (0-9) or Bangla (০-৯) numeric text into a non-negative number.
 */
export function parseAmountInput(raw: string): number {
  if (!raw) return 0;
  const normalized = normalizeDigits(raw).replace(/[,\s৳]/g, '');

  if (normalized === '' || normalized === '.' || normalized.startsWith('-')) {
    return 0;
  }

  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }
  return round2(parsed);
}

/**
 * Unified fee calculator for Cash Out, Send Money, Bank Transfer & NPSB
 * in both Exact Amount (forward) and From Balance (reverse) directions.
 */
export function calculateFee(input: FeeCalcInput): FeeCalcResult {
  const { direction, action, option } = input;
  const amount = Number.isFinite(input.amount) && input.amount > 0 ? round2(input.amount) : 0;

  if (amount <= 0) {
    return {
      inputAmount: 0,
      mainAmount: 0,
      fee: 0,
      totalDeducted: 0,
      leftover: 0,
      insufficientBalance: false,
      option,
    };
  }

  if (direction === 'exact') {
    const fee =
      option.feeType === 'percent' ? round2(amount * (option.rate ?? 0)) : option.flatFee ?? 0;
    return {
      inputAmount: amount,
      mainAmount: amount,
      fee,
      totalDeducted: round2(amount + fee),
      leftover: 0,
      insufficientBalance: false,
      option,
    };
  }

  // Reverse ("from_balance"): whole taka for Cash Out (agents/ATMs), 2 decimals otherwise
  const wholeOnly = action === 'cash_out';

  if (option.feeType === 'flat') {
    const flatFee = option.flatFee ?? 0;
    if (flatFee > 0 && amount <= flatFee) {
      return {
        inputAmount: amount,
        mainAmount: 0,
        fee: 0,
        totalDeducted: 0,
        leftover: amount,
        insufficientBalance: true,
        option,
      };
    }

    const raw = round2(amount - flatFee);
    const mainAmount = wholeOnly ? Math.floor(raw + 1e-9) : raw;
    const totalDeducted = round2(mainAmount + flatFee);
    const leftover = round2(amount - totalDeducted);

    return {
      inputAmount: amount,
      mainAmount,
      fee: flatFee,
      totalDeducted,
      leftover,
      insufficientBalance: false,
      option,
    };
  }

  const rate = option.rate ?? 0;
  const rawMax = amount / (1 + rate);
  let mainAmount = wholeOnly ? Math.floor(rawMax + 1e-9) : Math.floor(rawMax * 100 + 1e-9) / 100;
  const step = wholeOnly ? 1 : 0.01;

  while (mainAmount > 0 && round2(mainAmount + round2(mainAmount * rate)) > amount) {
    mainAmount = round2(mainAmount - step);
  }

  const fee = round2(mainAmount * rate);
  const totalDeducted = round2(mainAmount + fee);
  const leftover = round2(amount - totalDeducted);

  return {
    inputAmount: amount,
    mainAmount,
    fee,
    totalDeducted,
    leftover,
    insufficientBalance: false,
    option,
  };
}

/**
 * Evaluate transaction min/max warnings directly from FeeOption config.
 */
export function getLimitWarnings(amount: number, option: FeeOption): LimitWarning[] {
  if (!Number.isFinite(amount) || amount <= 0) return [];
  const warnings: LimitWarning[] = [];
  if (option.minSingleTx !== undefined && amount < option.minSingleTx) {
    warnings.push({ type: 'below_min', limit: option.minSingleTx });
  }
  if (option.maxSingleTx !== undefined && amount > option.maxSingleTx) {
    warnings.push({ type: 'above_max', limit: option.maxSingleTx });
  }
  return warnings;
}

/**
 * Compare all options for the given action sorted cheapest to most expensive.
 */
export function calculateActionComparison(amount: number, action: ActionId): ComparisonRow[] {
  const safeAmount = Number.isFinite(amount) && amount > 0 ? round2(amount) : 0;

  const entries: Array<{ provider: ProviderId | null; option: FeeOption }> =
    action === 'npsb'
      ? RATES.npsbOptions.map((option) => ({ provider: null, option }))
      : ALL_PROVIDERS.flatMap((provider) =>
          RATES.providers[provider][action].map((option) => ({ provider, option })),
        );

  const computed = entries.map((entry, idx) => {
    const calc = calculateFee({
      amount: safeAmount,
      direction: 'exact',
      action,
      option: entry.option,
    });
    return {
      ...calc,
      provider: entry.provider,
      action,
      optionId: entry.option.id,
      warnings: getLimitWarnings(safeAmount, entry.option),
      _idx: idx,
    };
  });

  computed.sort((a, b) => {
    if (a.fee !== b.fee) return a.fee - b.fee;
    const rateA = a.option.feeType === 'percent' ? a.option.rate ?? 0 : a.option.flatFee ?? 0;
    const rateB = b.option.feeType === 'percent' ? b.option.rate ?? 0 : b.option.flatFee ?? 0;
    if (rateA !== rateB) return rateA - rateB;
    return a._idx - b._idx;
  });

  const lowestFee = computed.length > 0 ? computed[0].fee : 0;
  const highestFee = computed.length > 0 ? computed[computed.length - 1].fee : 0;

  return computed.map(({ _idx, ...row }) => ({
    ...row,
    savingsVsHighest: safeAmount > 0 ? round2(highestFee - row.fee) : 0,
    isCheapest: safeAmount > 0 && row.fee === lowestFee,
  }));
}

export interface FormatTakaOptions {
  decimals?: 'auto' | 2 | 0;
  includeSymbol?: boolean;
}

export function formatTaka(
  value: number,
  lang: Lang = 'en',
  options: FormatTakaOptions = {},
): string {
  const { decimals = 2, includeSymbol = true } = options;
  const safe = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(safe);
  const isWhole = Math.abs(abs - Math.round(abs)) < 1e-9;

  let minFrac = 2;
  let maxFrac = 2;
  if (decimals === 0) {
    minFrac = 0;
    maxFrac = 0;
  } else if (decimals === 'auto') {
    minFrac = isWhole ? 0 : 2;
    maxFrac = 2;
  }

  const locale = lang === 'bn' ? 'bn-BD' : 'en-IN';
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  }).format(abs);

  const prefix = safe < 0 ? '-' : '';
  return includeSymbol ? `${prefix}৳${formatted}` : `${prefix}${formatted}`;
}

export function formatRatePercent(rate: number, lang: Lang = 'en'): string {
  const percent = Number((rate * 100).toFixed(3));
  return localizeDigits(`${percent}%`, lang);
}

export function formatOptionRate(option: FeeOption, lang: Lang = 'en'): string {
  if (option.feeType === 'percent') {
    return formatRatePercent(option.rate ?? 0, lang);
  }
  const flat = option.flatFee ?? 0;
  if (flat === 0) {
    return TRANSLATIONS[lang].results.free;
  }
  return formatTaka(flat, lang, { decimals: 0 });
}

export function localizeDigits(text: string, lang: Lang): string {
  if (lang !== 'bn') return text;
  return text.replace(/[0-9]/g, (d) => BANGLA_DIGITS[Number(d)]);
}

/**
 * Build a concise, copy-ready summary string in English or Bangla.
 */
export function buildCopyText(
  params:
    | {
        mode: 'single';
        lang: Lang;
        provider: ProviderId | null;
        action: ActionId;
        direction: Direction;
        result: FeeCalcResult;
      }
    | {
        mode: 'compare';
        lang: Lang;
        action: ActionId;
        amount: number;
        rows: ComparisonRow[];
      },
): string {
  const { lang } = params;
  const t = TRANSLATIONS[lang];

  if (params.mode === 'single') {
    const { provider, action, direction, result } = params;
    const actionLabel = t.actions[action];
    const optLabel = getOptionLabel(lang, provider, action, result.option.id);
    const title =
      action === 'npsb' || provider === null
        ? `${actionLabel} ${optLabel}`
        : `${t.providers[provider]} ${actionLabel} (${optLabel})`;
    const rateStr = formatOptionRate(result.option, lang);
    const feeStr =
      result.fee === 0 ? t.results.free : formatTaka(result.fee, lang, { decimals: 2 });

    if (direction === 'exact') {
      const amtStr = formatTaka(result.mainAmount, lang, { decimals: 'auto' });
      const totalStr = formatTaka(result.totalDeducted, lang, { decimals: 2 });
      return lang === 'bn'
        ? `${title} [${rateStr}]: ${amtStr} এর জন্য মোট ${totalStr} (চার্জ: ${feeStr})।`
        : `${title} [${rateStr}]: ${amtStr} → Total ${totalStr} (fee: ${feeStr}).`;
    }

    const balStr = formatTaka(result.inputAmount, lang, { decimals: 'auto' });
    const maxStr = formatTaka(result.mainAmount, lang, {
      decimals: action === 'cash_out' ? 0 : 2,
    });
    const leftStr = formatTaka(result.leftover, lang, { decimals: 2 });
    return lang === 'bn'
      ? `${title} [${rateStr}]: ${balStr} ব্যালেন্সে সর্বোচ্চ ${maxStr} (চার্জ: ${feeStr}, অবশিষ্ট: ${leftStr})।`
      : `${title} [${rateStr}]: From ${balStr} → Max ${maxStr} (fee: ${feeStr}, leftover: ${leftStr}).`;
  }

  const amtStr = formatTaka(params.amount, lang, { decimals: 'auto' });
  const header =
    lang === 'bn'
      ? `${t.actions[params.action]} চার্জ তুলনা (${amtStr}):`
      : `${t.actions[params.action]} comparison (${amtStr}):`;

  const lines = params.rows.map((row, idx) => {
    const rank = localizeDigits(`${idx + 1}.`, lang);
    const optLabel = getOptionLabel(lang, row.provider, row.action, row.optionId);
    const label = row.provider ? `${t.providers[row.provider]} ${optLabel}` : optLabel;
    const rate = formatOptionRate(row.option, lang);
    const fee = row.fee === 0 ? t.results.free : formatTaka(row.fee, lang, { decimals: 2 });
    return `${rank} ${label} (${rate}) — ${fee}`;
  });

  return [header, ...lines].join('\n');
}
