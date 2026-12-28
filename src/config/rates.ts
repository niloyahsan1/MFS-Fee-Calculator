export type ProviderId = 'bkash' | 'nagad' | 'rocket' | 'upay';
export type ActionId = 'cash_out' | 'send_money' | 'bank_transfer' | 'npsb';
export type Direction = 'exact' | 'from_balance';
export type ViewTab = 'calculate' | 'compare';
export type Lang = 'en' | 'bn';

export interface FeeOption {
  id: string;
  feeType: 'percent' | 'flat';
  rate?: number;
  flatFee?: number;
  minSingleTx?: number;
  maxSingleTx?: number;
}

export interface ProviderThemeSpec {
  dot: string;
  dotRing?: string;
  stripe: string;
  textLight: string;
  textDark: string;
  tintLight: string;
  tintDark: string;
  border: string;
  buttonBg: string;
  buttonText: string;
}

export interface ResolvedProviderTheme {
  dot: string;
  dotRing?: string;
  stripe: string;
  text: string;
  tint: string;
  border: string;
  buttonBg: string;
  buttonText: string;
}

export const ALL_PROVIDERS: readonly ProviderId[] = ['bkash', 'nagad', 'rocket', 'upay'];
export const ALL_ACTIONS: readonly ActionId[] = [
  'cash_out',
  'send_money',
  'bank_transfer',
  'npsb',
];

export const RATES = {
  verifiedDate: 'Dec 2026',
  quickAmounts: [500, 1000, 2000, 5000, 10000, 20000, 25000] as const,
  // Regulated Bangladesh Bank NPSB caps (VAT included, sender pays)
  npsbOptions: [
    { id: 'mfs_to_mfs', feeType: 'percent', rate: 0.0085 },
    { id: 'mfs_to_bank', feeType: 'percent', rate: 0.0085 },
    { id: 'bank_to_mfs', feeType: 'percent', rate: 0.0015 },
  ] as readonly FeeOption[],
  providers: {
    bkash: {
      id: 'bkash' as const,
      accent: '#E2136E',
      theme: {
        dot: '#E2136E',
        stripe: 'linear-gradient(90deg, #E2136E 0%, #B80D57 100%)',
        textLight: '#C81060',
        textDark: '#F4629F',
        tintLight: 'rgba(226, 19, 110, 0.10)',
        tintDark: 'rgba(244, 98, 159, 0.16)',
        border: '#E2136E',
        buttonBg: 'linear-gradient(135deg, #E2136E 0%, #BC0F5A 100%)',
        buttonText: '#FFFFFF',
      } as ProviderThemeSpec,
      cash_out: [
        { id: 'regular_agent', feeType: 'percent', rate: 0.0185, maxSingleTx: 30000 },
        { id: 'priyo_agent', feeType: 'percent', rate: 0.01395, maxSingleTx: 30000 },
        { id: 'atm', feeType: 'percent', rate: 0.0149, minSingleTx: 3000, maxSingleTx: 20000 },
      ] as readonly FeeOption[],
      send_money: [
        { id: 'priyo_free', feeType: 'flat', flatFee: 0 },
        { id: 'standard', feeType: 'flat', flatFee: 5 },
        { id: 'above_tier', feeType: 'flat', flatFee: 10 },
      ] as readonly FeeOption[],
      bank_transfer: [
        { id: 'partner_bank', feeType: 'percent', rate: 0.011 },
        { id: 'govt_bank', feeType: 'percent', rate: 0.01 },
      ] as readonly FeeOption[],
    },
    nagad: {
      id: 'nagad' as const,
      accent: '#F7941D',
      theme: {
        dot: '#F7941D',
        stripe: 'linear-gradient(90deg, #F7941D 0%, #E04819 100%)',
        textLight: '#B85D00',
        textDark: '#F9A94B',
        tintLight: 'rgba(247, 148, 29, 0.13)',
        tintDark: 'rgba(249, 169, 75, 0.16)',
        border: '#E58512',
        buttonBg: 'linear-gradient(135deg, #F28B18 0%, #D94E18 100%)',
        buttonText: '#FFFFFF',
      } as ProviderThemeSpec,
      cash_out: [
        { id: 'app', feeType: 'percent', rate: 0.01299, maxSingleTx: 30000 },
        { id: 'ussd', feeType: 'percent', rate: 0.015, maxSingleTx: 30000 },
        { id: 'islamic', feeType: 'percent', rate: 0.015, maxSingleTx: 30000 },
      ] as readonly FeeOption[],
      send_money: [{ id: 'standard', feeType: 'flat', flatFee: 5 }] as readonly FeeOption[],
      bank_transfer: [{ id: 'bank', feeType: 'percent', rate: 0.0085 }] as readonly FeeOption[],
    },
    rocket: {
      id: 'rocket' as const,
      accent: '#8C3494',
      theme: {
        dot: '#8C3494',
        stripe: 'linear-gradient(90deg, #9B3CA3 0%, #5B2182 100%)',
        textLight: '#7E2B86',
        textDark: '#CC7AD5',
        tintLight: 'rgba(140, 52, 148, 0.11)',
        tintDark: 'rgba(204, 122, 213, 0.17)',
        border: '#9B42A3',
        buttonBg: 'linear-gradient(135deg, #96399E 0%, #65258A 100%)',
        buttonText: '#FFFFFF',
      } as ProviderThemeSpec,
      cash_out: [
        { id: 'agent', feeType: 'percent', rate: 0.0167, maxSingleTx: 30000 },
        { id: 'atm', feeType: 'percent', rate: 0.009, minSingleTx: 1000, maxSingleTx: 25000 },
      ] as readonly FeeOption[],
      send_money: [
        { id: 'app', feeType: 'flat', flatFee: 0 },
        { id: 'ussd', feeType: 'flat', flatFee: 5 },
      ] as readonly FeeOption[],
      bank_transfer: [{ id: 'dbbl', feeType: 'percent', rate: 0.009 }] as readonly FeeOption[],
    },
    upay: {
      id: 'upay' as const,
      accent: '#0054A6',
      theme: {
        dot: '#FFD100',
        stripe: 'linear-gradient(90deg, #FFD100 0%, #0054A6 100%)',
        textLight: '#004B93',
        textDark: '#FFD100',
        tintLight: 'rgba(255, 209, 0, 0.28)',
        tintDark: 'rgba(255, 209, 0, 0.16)',
        border: '#D9AE00',
        buttonBg: 'linear-gradient(135deg, #FFD100 0%, #F0B900 100%)',
        buttonText: '#003B73',
      } as ProviderThemeSpec,
      cash_out: [
        { id: 'agent', feeType: 'percent', rate: 0.014, maxSingleTx: 30000 },
        { id: 'atm', feeType: 'percent', rate: 0.008, minSingleTx: 500, maxSingleTx: 30000 },
      ] as readonly FeeOption[],
      send_money: [{ id: 'free', feeType: 'flat', flatFee: 0 }] as readonly FeeOption[],
      bank_transfer: [{ id: 'bank', feeType: 'percent', rate: 0.01 }] as readonly FeeOption[],
    },
  },
} as const;

export function getOptionsFor(provider: ProviderId, action: ActionId): readonly FeeOption[] {
  if (action === 'npsb') {
    return RATES.npsbOptions;
  }
  return RATES.providers[provider][action];
}

export function getLowestCashOutRate(provider: ProviderId): number {
  return Math.min(...RATES.providers[provider].cash_out.map((opt) => opt.rate ?? 0));
}

export function getProviderTheme(provider: ProviderId, isDark: boolean): ResolvedProviderTheme {
  const spec = RATES.providers[provider].theme;
  return {
    dot: spec.dot,
    dotRing: spec.dotRing,
    stripe: spec.stripe,
    text: isDark ? spec.textDark : spec.textLight,
    tint: isDark ? spec.tintDark : spec.tintLight,
    border: spec.border,
    buttonBg: spec.buttonBg,
    buttonText: spec.buttonText,
  };
}
