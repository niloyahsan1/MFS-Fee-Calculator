import type { ActionId, Lang, ProviderId } from '../config/rates';

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  picker: {
    heading: string;
    subheading: string;
    fromRate: string;
    actionsSummary: string;
    compareCardTitle: string;
    compareCardSub: string;
    backToMfs: string;
    openLabel: string;
  };
  viewTabs: {
    calculate: string;
    compare: string;
  };
  actions: Record<ActionId, string>;
  directions: {
    exact: string;
    from_balance: string;
  };
  input: {
    exactLabel: string;
    fromBalanceLabel: string;
    compareLabel: string;
    placeholder: string;
    clearAria: string;
  };
  providerLabel: string;
  methodLabel: string;
  providers: Record<ProviderId, string>;
  npsbTitle: string;
  npsbNote: string;
  optionNames: Record<string, string>;
  results: {
    totalDeducted: string;
    maxAmount: string;
    amount: string;
    startingBalance: string;
    fee: string;
    leftover: string;
    free: string;
    insufficientBalance: string;
    zeroPrompt: string;
    copy: string;
    copyAll: string;
    copied: string;
  };
  compare: {
    allProviders: string;
    cheapest: string;
    save: string;
    fee: string;
    total: string;
    copyRowAria: string;
    npsbSubtitle: string;
    sortedSubtitle: string;
  };
  warnings: {
    belowMin: string;
    aboveMax: string;
  };
  themeToggleAria: string;
  footerDisclaimer: string;
}

export const TRANSLATIONS: Record<Lang, Translations> = {
  en: {
    appTitle: 'MFS Fee Calculator',
    appSubtitle: 'bKash, Nagad, Rocket & Upay · Zero ads',
    picker: {
      heading: 'Which MFS are you using?',
      subheading: 'Pick a provider to check fees before you send, or compare all 4 side by side.',
      fromRate: 'From',
      actionsSummary: 'Cash Out · Send · Bank · NPSB',
      compareCardTitle: 'Compare all 4 MFS side by side',
      compareCardSub: 'Cash Out, Send Money, Bank Transfer & NPSB ranked cheapest first',
      backToMfs: 'Change MFS',
      openLabel: 'Open',
    },
    viewTabs: {
      calculate: 'Calculator',
      compare: 'Compare All',
    },
    actions: {
      cash_out: 'Cash Out',
      send_money: 'Send Money',
      bank_transfer: 'Bank Transfer',
      npsb: 'NPSB',
    },
    directions: {
      exact: 'Exact Amount',
      from_balance: 'From Balance',
    },
    input: {
      exactLabel: 'Amount to send / receive',
      fromBalanceLabel: 'Available balance',
      compareLabel: 'Amount to compare',
      placeholder: '0',
      clearAria: 'Clear amount',
    },
    providerLabel: 'Provider',
    methodLabel: 'Method',
    providers: {
      bkash: 'bKash',
      nagad: 'Nagad',
      rocket: 'Rocket',
      upay: 'Upay',
    },
    npsbTitle: 'NPSB Interoperable',
    npsbNote: 'Bangladesh Bank cap · Sender pays',
    optionNames: {
      'bkash:cash_out:regular_agent': 'Regular Agent',
      'bkash:cash_out:priyo_agent': 'Priyo Agent',
      'bkash:cash_out:atm': 'Bank ATM',
      'bkash:send_money:priyo_free': 'Priyo (≤৳25k)',
      'bkash:send_money:standard': 'Standard',
      'bkash:send_money:above_tier': 'Above Tier',
      'bkash:bank_transfer:partner_bank': 'Partner Bank',
      'bkash:bank_transfer:govt_bank': 'Govt Bank',
      'nagad:cash_out:app': 'App',
      'nagad:cash_out:ussd': 'USSD (*167#)',
      'nagad:cash_out:islamic': 'Islamic',
      'nagad:send_money:standard': 'Standard',
      'nagad:bank_transfer:bank': 'Bank Transfer',
      'rocket:cash_out:agent': 'Agent',
      'rocket:cash_out:atm': 'DBBL ATM',
      'rocket:send_money:app': 'App',
      'rocket:send_money:ussd': 'USSD (*322#)',
      'rocket:bank_transfer:dbbl': 'DBBL Bank',
      'upay:cash_out:agent': 'Agent',
      'upay:cash_out:atm': 'UCB ATM',
      'upay:send_money:free': 'App / *268#',
      'upay:bank_transfer:bank': 'Bank / Visa Card',
      'npsb:mfs_to_mfs': 'MFS → MFS',
      'npsb:mfs_to_bank': 'MFS → Bank',
      'npsb:bank_to_mfs': 'Bank → MFS',
    },
    results: {
      totalDeducted: 'Total deducted',
      maxAmount: 'Max available',
      amount: 'Amount',
      startingBalance: 'Balance',
      fee: 'Fee',
      leftover: 'Leftover',
      free: 'Free',
      insufficientBalance: 'Balance is too low to cover the flat fee.',
      zeroPrompt: 'Enter an amount to calculate instantly.',
      copy: 'Copy',
      copyAll: 'Copy List',
      copied: 'Copied!',
    },
    compare: {
      allProviders: 'All',
      cheapest: 'Cheapest',
      save: 'Save',
      fee: 'Fee',
      total: 'Total',
      copyRowAria: 'Copy summary',
      npsbSubtitle: 'Regulated Bangladesh Bank NPSB rates (same across all MFS)',
      sortedSubtitle: 'Sorted cheapest to most expensive',
    },
    warnings: {
      belowMin: 'Min',
      aboveMax: 'Max',
    },
    themeToggleAria: 'Toggle light and dark theme',
    footerDisclaimer: 'Rates verified Dec 2026 — confirm final fee on the app screen before sending.',
  },
  bn: {
    appTitle: 'এমএফএস চার্জ ক্যালকুলেটর',
    appSubtitle: 'বিকাশ, নগদ, রকেট ও উপায় · বিজ্ঞাপনমুক্ত',
    picker: {
      heading: 'কোন এমএফএস ব্যবহার করছেন?',
      subheading: 'লেনদেনের আগে চার্জ জানতে একটি সেবা বেছে নিন, অথবা ৪টি একসাথে তুলনা করুন।',
      fromRate: 'সর্বনিম্ন',
      actionsSummary: 'ক্যাশ আউট · সেন্ড · ব্যাংক · এনপিএসবি',
      compareCardTitle: '৪টি এমএফএস একসাথে তুলনা করুন',
      compareCardSub: 'ক্যাশ আউট, সেন্ড মানি, ব্যাংক ট্রান্সফার ও এনপিএসবি চার্জ',
      backToMfs: 'এমএফএস পরিবর্তন',
      openLabel: 'দেখুন',
    },
    viewTabs: {
      calculate: 'হিসাব',
      compare: 'তুলনা',
    },
    actions: {
      cash_out: 'ক্যাশ আউট',
      send_money: 'সেন্ড মানি',
      bank_transfer: 'ব্যাংক ট্রান্সফার',
      npsb: 'এনপিএসবি',
    },
    directions: {
      exact: 'নির্দিষ্ট টাকা',
      from_balance: 'ব্যালেন্স থেকে',
    },
    input: {
      exactLabel: 'যে টাকা পাঠাতে / তুলতে চান',
      fromBalanceLabel: 'অ্যাকাউন্ট ব্যালেন্স',
      compareLabel: 'তুলনার টাকার পরিমাণ',
      placeholder: '০',
      clearAria: 'টাকার পরিমাণ মুছুন',
    },
    providerLabel: 'সেবা',
    methodLabel: 'মাধ্যম',
    providers: {
      bkash: 'বিকাশ',
      nagad: 'নগদ',
      rocket: 'রকেট',
      upay: 'উপায়',
    },
    npsbTitle: 'এনপিএসবি ইন্টারঅপারেবল',
    npsbNote: 'বাংলাদেশ ব্যাংক নির্ধারিত সীমা · প্রেরক দেবেন',
    optionNames: {
      'bkash:cash_out:regular_agent': 'রেগুলার এজেন্ট',
      'bkash:cash_out:priyo_agent': 'প্রিয় এজেন্ট',
      'bkash:cash_out:atm': 'ব্যাংক এটিএম',
      'bkash:send_money:priyo_free': 'প্রিয় (≤৳২৫হ)',
      'bkash:send_money:standard': 'সাধারণ',
      'bkash:send_money:above_tier': 'লিমিটের বেশি',
      'bkash:bank_transfer:partner_bank': 'পার্টনার ব্যাংক',
      'bkash:bank_transfer:govt_bank': 'সরকারি ব্যাংক',
      'nagad:cash_out:app': 'অ্যাপ',
      'nagad:cash_out:ussd': 'ইউএসএসডি (*১৬৭#)',
      'nagad:cash_out:islamic': 'ইসলামিক',
      'nagad:send_money:standard': 'সাধারণ',
      'nagad:bank_transfer:bank': 'ব্যাংক ট্রান্সফার',
      'rocket:cash_out:agent': 'এজেন্ট',
      'rocket:cash_out:atm': 'ডিবিবিএল এটিএম',
      'rocket:send_money:app': 'অ্যাপ',
      'rocket:send_money:ussd': 'ইউএসএসডি (*৩২২#)',
      'rocket:bank_transfer:dbbl': 'ডিবিবিএল ব্যাংক',
      'upay:cash_out:agent': 'এজেন্ট',
      'upay:cash_out:atm': 'ইউসিবি এটিএম',
      'upay:send_money:free': 'অ্যাপ / *২৬৮#',
      'upay:bank_transfer:bank': 'ব্যাংক / ভিসা কার্ড',
      'npsb:mfs_to_mfs': 'এমএফএস → এমএফএস',
      'npsb:mfs_to_bank': 'এমএফএস → ব্যাংক',
      'npsb:bank_to_mfs': 'ব্যাংক → এমএফএস',
    },
    results: {
      totalDeducted: 'মোট কাটবে',
      maxAmount: 'সর্বোচ্চ পাওয়া যাবে',
      amount: 'টাকার পরিমাণ',
      startingBalance: 'ব্যালেন্স',
      fee: 'চার্জ',
      leftover: 'অবশিষ্ট',
      free: 'ফ্রি',
      insufficientBalance: 'ফ্ল্যাট চার্জ দেওয়ার মতো ব্যালেন্স নেই।',
      zeroPrompt: 'হিসাব দেখতে টাকার পরিমাণ লিখুন।',
      copy: 'কপি',
      copyAll: 'তালিকা কপি',
      copied: 'কপি হয়েছে!',
    },
    compare: {
      allProviders: 'সব',
      cheapest: 'সাশ্রয়ী',
      save: 'সাশ্রয়',
      fee: 'চার্জ',
      total: 'মোট',
      copyRowAria: 'কপি করুন',
      npsbSubtitle: 'বাংলাদেশ ব্যাংক নির্ধারিত এনপিএসবি রেট (সব এমএফএস-এ সমান)',
      sortedSubtitle: 'কম চার্জ থেকে বেশি চার্জ অনুযায়ী সাজানো',
    },
    warnings: {
      belowMin: 'সর্বনিম্ন',
      aboveMax: 'সর্বোচ্চ',
    },
    themeToggleAria: 'লাইট ও ডার্ক মোড পরিবর্তন করুন',
    footerDisclaimer: 'রেট যাচাই: ডিসেম্বর ২০২৬ — পাঠানোর আগে অ্যাপ স্ক্রিনে চূড়ান্ত চার্জ নিশ্চিত করুন।',
  },
};

export function getOptionLabel(
  lang: Lang,
  provider: ProviderId | null,
  action: ActionId,
  optionId: string,
): string {
  const names = TRANSLATIONS[lang].optionNames;
  const key = action === 'npsb' || provider === null ? `npsb:${optionId}` : `${provider}:${action}:${optionId}`;
  return names[key] ?? optionId;
}
