import { describe, expect, it } from 'vitest';
import { getOptionsFor } from '../config/rates';
import {
  buildCopyText,
  calculateActionComparison,
  calculateFee,
  getLimitWarnings,
  localizeDigits,
  normalizeDigits,
  parseAmountInput,
  round2,
} from './calculator';

describe('round2 & parseAmountInput', () => {
  it('avoids floating-point drift', () => {
    expect(round2(10000 * 0.0185)).toBe(185);
    expect(round2(184.99999999999997)).toBe(185);
    expect(round2(9999 * 0.01299)).toBe(129.89);
    expect(round2(-5)).toBe(0);
    expect(round2(Number.NaN)).toBe(0);
  });

  it('parses EN, BN, and edge-case inputs cleanly', () => {
    expect(parseAmountInput('')).toBe(0);
    expect(parseAmountInput('0')).toBe(0);
    expect(parseAmountInput('-500')).toBe(0);
    expect(parseAmountInput('5,000')).toBe(5000);
    expect(parseAmountInput('৫০০০')).toBe(5000);
    expect(parseAmountInput('৳১০,০০০.২৫')).toBe(10000.25);
  });

  it('round-trips digits between English and Bangla cleanly', () => {
    expect(localizeDigits('5000.25', 'bn')).toBe('৫০০০.২৫');
    expect(localizeDigits('5000.25', 'en')).toBe('5000.25');
    expect(normalizeDigits('৫০০০.২৫')).toBe('5000.25');
    expect(normalizeDigits('5০0০')).toBe('5000');
  });
});

describe('calculateFee across all 4 actions', () => {
  it('calculates exact Cash Out fees for all 4 MFS', () => {
    const bkashAgent = getOptionsFor('bkash', 'cash_out')[0];
    expect(
      calculateFee({ amount: 10000, direction: 'exact', action: 'cash_out', option: bkashAgent }),
    ).toMatchObject({ fee: 185, totalDeducted: 10185 });

    const nagadApp = getOptionsFor('nagad', 'cash_out')[0];
    expect(
      calculateFee({ amount: 10000, direction: 'exact', action: 'cash_out', option: nagadApp }),
    ).toMatchObject({ fee: 129.9, totalDeducted: 10129.9 });

    const rocketAtm = getOptionsFor('rocket', 'cash_out')[1];
    expect(
      calculateFee({ amount: 10000, direction: 'exact', action: 'cash_out', option: rocketAtm }),
    ).toMatchObject({ fee: 90, totalDeducted: 10090 });

    const upayAtm = getOptionsFor('upay', 'cash_out')[1];
    expect(
      calculateFee({ amount: 10000, direction: 'exact', action: 'cash_out', option: upayAtm }),
    ).toMatchObject({ fee: 80, totalDeducted: 10080 });
  });

  it('calculates whole-taka reverse Cash Out with balance invariant', () => {
    const bkashAgent = getOptionsFor('bkash', 'cash_out')[0];
    const res = calculateFee({
      amount: 10000,
      direction: 'from_balance',
      action: 'cash_out',
      option: bkashAgent,
    });
    expect(res.mainAmount).toBe(9818);
    expect(res.fee).toBe(181.63);
    expect(res.leftover).toBe(0.37);
    expect(round2(res.totalDeducted + res.leftover)).toBe(10000);
  });

  it('calculates flat Send Money fees in both directions and handles insufficient balance', () => {
    const bkash5 = getOptionsFor('bkash', 'send_money')[1];
    expect(
      calculateFee({ amount: 5000, direction: 'exact', action: 'send_money', option: bkash5 }),
    ).toMatchObject({ mainAmount: 5000, fee: 5, totalDeducted: 5005 });

    expect(
      calculateFee({
        amount: 5000,
        direction: 'from_balance',
        action: 'send_money',
        option: bkash5,
      }),
    ).toMatchObject({ mainAmount: 4995, fee: 5, totalDeducted: 5000, leftover: 0 });

    expect(
      calculateFee({ amount: 5, direction: 'from_balance', action: 'send_money', option: bkash5 }),
    ).toMatchObject({ insufficientBalance: true, mainAmount: 0, leftover: 5 });

    const upayFree = getOptionsFor('upay', 'send_money')[0];
    expect(
      calculateFee({ amount: 5000, direction: 'exact', action: 'send_money', option: upayFree }),
    ).toMatchObject({ fee: 0, totalDeducted: 5000 });
  });

  it('calculates Bank Transfer & NPSB fees with 2-decimal reverse precision', () => {
    const bkashBank = getOptionsFor('bkash', 'bank_transfer')[0]; // 1.10%
    expect(
      calculateFee({ amount: 10000, direction: 'exact', action: 'bank_transfer', option: bkashBank }),
    ).toMatchObject({ fee: 110, totalDeducted: 10110 });

    const nagadBank = getOptionsFor('nagad', 'bank_transfer')[0]; // 0.85%
    expect(
      calculateFee({ amount: 10000, direction: 'exact', action: 'bank_transfer', option: nagadBank }),
    ).toMatchObject({ fee: 85, totalDeducted: 10085 });

    const npsbMfs = getOptionsFor('bkash', 'npsb')[0]; // 0.85%
    expect(
      calculateFee({ amount: 10000, direction: 'exact', action: 'npsb', option: npsbMfs }),
    ).toMatchObject({ fee: 85, totalDeducted: 10085 });

    const revNpsb = calculateFee({
      amount: 10000,
      direction: 'from_balance',
      action: 'npsb',
      option: npsbMfs,
    });
    expect(round2(revNpsb.totalDeducted + revNpsb.leftover)).toBe(10000);
    // 10000 / 1.0085 = 9915.7164... floored to 2 decimals is 9915.71
    expect(revNpsb.mainAmount).toBe(9915.71);
    expect(revNpsb.fee).toBe(84.28);
    expect(revNpsb.leftover).toBe(0.01);

    const npsbBankToMfs = getOptionsFor('bkash', 'npsb')[2]; // 0.15%
    expect(
      calculateFee({ amount: 10000, direction: 'exact', action: 'npsb', option: npsbBankToMfs }),
    ).toMatchObject({ fee: 15, totalDeducted: 10015 });
  });
});

describe('calculateActionComparison', () => {
  it('compares cash_out (10 rows), send_money (7 rows), bank_transfer (5 rows), and npsb (3 rows)', () => {
    const cashOut = calculateActionComparison(10000, 'cash_out');
    expect(cashOut).toHaveLength(10);
    expect(cashOut[0].provider).toBe('upay');
    expect(cashOut[0].optionId).toBe('atm');
    expect(cashOut[0].savingsVsHighest).toBe(105);
    expect(cashOut[cashOut.length - 1].provider).toBe('bkash');
    expect(cashOut[cashOut.length - 1].optionId).toBe('regular_agent');

    const sendMoney = calculateActionComparison(5000, 'send_money');
    expect(sendMoney).toHaveLength(7);
    expect(sendMoney[0].fee).toBe(0);
    expect(sendMoney[0].isCheapest).toBe(true);

    const bankTransfer = calculateActionComparison(10000, 'bank_transfer');
    expect(bankTransfer).toHaveLength(5);
    expect(bankTransfer[0].provider).toBe('nagad');
    expect(bankTransfer[0].fee).toBe(85);

    const npsb = calculateActionComparison(10000, 'npsb');
    expect(npsb).toHaveLength(3);
    expect(npsb[0].optionId).toBe('bank_to_mfs');
    expect(npsb[0].fee).toBe(15);
  });
});

describe('getLimitWarnings & buildCopyText', () => {
  it('returns min/max warnings from option limits', () => {
    const bkashAtm = getOptionsFor('bkash', 'cash_out')[2];
    expect(getLimitWarnings(1000, bkashAtm)).toEqual([{ type: 'below_min', limit: 3000 }]);
    expect(getLimitWarnings(25000, bkashAtm)).toEqual([{ type: 'above_max', limit: 20000 }]);
    expect(getLimitWarnings(10000, bkashAtm)).toEqual([]);
  });

  it('builds concise EN and BN copy text without duplicated provider names', () => {
    const opt = getOptionsFor('nagad', 'cash_out')[0];
    const res = calculateFee({ amount: 10000, direction: 'exact', action: 'cash_out', option: opt });
    const en = buildCopyText({
      mode: 'single',
      lang: 'en',
      provider: 'nagad',
      action: 'cash_out',
      direction: 'exact',
      result: res,
    });
    expect(en).toContain('Nagad Cash Out (App)');
    expect(en).toContain('৳10,129.90');

    const bn = buildCopyText({
      mode: 'single',
      lang: 'bn',
      provider: 'nagad',
      action: 'cash_out',
      direction: 'exact',
      result: res,
    });
    expect(bn).toContain('নগদ ক্যাশ আউট (অ্যাপ)');
    expect(bn).toContain('৳১০,১২৯.৯০');
  });
});
