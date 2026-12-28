import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ActionOptionsPanel } from './components/ActionOptionsPanel';
import { AmountInput } from './components/AmountInput';
import { CompareView } from './components/CompareView';
import { Header } from './components/Header';
import { MfsSelector } from './components/MfsSelector';
import { ResultCard } from './components/ResultCard';
import {
  ALL_PROVIDERS,
  getOptionsFor,
  getProviderTheme,
  type ActionId,
  type Direction,
  type Lang,
  type ProviderId,
  type ViewTab,
} from './config/rates';
import { useLocalStorage } from './hooks/useLocalStorage';
import { TRANSLATIONS } from './i18n/translations';
import { calculateFee, getLimitWarnings, parseAmountInput } from './utils/calculator';

type ThemePref = 'light' | 'dark';
type Screen = 'select' | 'calculator';

function getInitialTheme(): ThemePref {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function App() {
  const [theme, setTheme] = useLocalStorage<ThemePref>('mfs-calc-theme', getInitialTheme());
  const [lang, setLang] = useLocalStorage<Lang>('mfs-calc-lang', 'en');
  const [screen, setScreen] = useState<Screen>('select');
  const [viewTab, setViewTab] = useState<ViewTab>('calculate');
  const [provider, setProvider] = useLocalStorage<ProviderId>('mfs-calc-provider', 'bkash');
  const [action, setAction] = useLocalStorage<ActionId>('mfs-calc-action', 'cash_out');
  const [direction, setDirection] = useLocalStorage<Direction>('mfs-calc-direction', 'exact');
  const [optionId, setOptionId] = useState<string>(
    () => getOptionsFor(provider, action)[0].id,
  );
  const [rawAmount, setRawAmount] = useState<string>('5000');

  const isDark = theme === 'dark';

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#1b1f27' : '#efece6');
    }
    root.lang = lang;
    document.title = TRANSLATIONS[lang].appTitle;
  }, [isDark, lang]);

  const options = useMemo(() => getOptionsFor(provider, action), [provider, action]);
  const activeOption = useMemo(
    () => options.find((opt) => opt.id === optionId) ?? options[0],
    [options, optionId],
  );

  const handleSelectProvider = (next: ProviderId) => {
    setProvider(next);
    const nextOptions = getOptionsFor(next, action);
    if (!nextOptions.some((o) => o.id === optionId)) {
      setOptionId(nextOptions[0].id);
    }
  };

  const handleSelectAction = (next: ActionId) => {
    setAction(next);
    const nextOptions = getOptionsFor(provider, next);
    if (!nextOptions.some((o) => o.id === optionId)) {
      setOptionId(nextOptions[0].id);
    }
  };

  const handleSelectProviderFromLanding = (next: ProviderId) => {
    handleSelectProvider(next);
    setViewTab('calculate');
    setScreen('calculator');
  };

  const handleOpenCompareFromLanding = () => {
    setViewTab('compare');
    setScreen('calculator');
  };

  const numericAmount = useMemo(() => parseAmountInput(rawAmount), [rawAmount]);

  const calcResult = useMemo(
    () =>
      calculateFee({
        amount: numericAmount,
        direction,
        action,
        option: activeOption,
      }),
    [numericAmount, direction, action, activeOption],
  );

  const warnings = useMemo(
    () =>
      getLimitWarnings(
        direction === 'from_balance' ? calcResult.mainAmount : numericAmount,
        activeOption,
      ),
    [direction, calcResult.mainAmount, numericAmount, activeOption],
  );

  const t = TRANSLATIONS[lang];

  const amountInputNode = (
    <AmountInput
      rawValue={rawAmount}
      numericValue={numericAmount}
      onRawChange={setRawAmount}
      viewTab={viewTab}
      direction={direction}
      onDirectionChange={setDirection}
      provider={provider}
      isDark={isDark}
      lang={lang}
    />
  );

  return (
    <div className="min-h-dvh bg-page text-ink flex flex-col">
      <div className="w-full mx-auto max-w-5xl px-4 sm:px-6 py-4 sm:py-5 flex-1 flex flex-col">
        <Header
          lang={lang}
          onLangChange={setLang}
          isDark={isDark}
          onToggleTheme={() => setTheme(isDark ? 'light' : 'dark')}
          onGoHome={() => setScreen('select')}
        />

        {screen === 'select' ? (
          <main className="flex-1 flex flex-col justify-center">
            <MfsSelector
              lang={lang}
              isDark={isDark}
              onSelectProvider={handleSelectProviderFromLanding}
              onOpenCompare={handleOpenCompareFromLanding}
            />
          </main>
        ) : (
          <main className="space-y-4">
            {/* Compact horizontal workspace bar */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setScreen('select')}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-3 py-2 text-xs font-semibold text-ink-2 hover:text-ink hover:border-line-strong transition-colors cursor-pointer shadow-2xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{t.picker.backToMfs}</span>
                </button>

                {viewTab === 'calculate' && action !== 'npsb' && (
                  <div
                    className="inline-flex items-center gap-1 rounded-xl border border-line bg-card p-1 shadow-2xs shrink-0"
                    role="group"
                    aria-label={t.providerLabel}
                  >
                    {ALL_PROVIDERS.map((pid) => {
                      const active = provider === pid;
                      const pTheme = getProviderTheme(pid, isDark);
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => handleSelectProvider(pid)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                            active ? 'shadow-2xs' : 'text-ink-2 hover:text-ink'
                          }`}
                          style={
                            active ? { backgroundColor: pTheme.tint, color: pTheme.text } : undefined
                          }
                        >
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{
                              background: pTheme.stripe,
                              opacity: active ? 1 : 0.65,
                            }}
                            aria-hidden="true"
                          />
                          <span>{t.providers[pid]}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div
                className="grid grid-cols-2 gap-1 rounded-xl bg-track p-1 border border-line md:w-64 shrink-0"
                role="tablist"
                aria-label="View mode"
              >
                {(['calculate', 'compare'] as ViewTab[]).map((tab) => {
                  const active = viewTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setViewTab(tab)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        active ? 'bg-pill text-ink shadow-sm' : 'text-ink-2 hover:text-ink'
                      }`}
                    >
                      {t.viewTabs[tab]}
                    </button>
                  );
                })}
              </div>
            </div>

            {viewTab === 'compare' ? (
              <CompareView
                amount={numericAmount}
                action={action}
                onActionChange={handleSelectAction}
                amountInputSlot={amountInputNode}
                isDark={isDark}
                lang={lang}
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
                <div className="lg:col-span-7 space-y-4">
                  {amountInputNode}
                  <ActionOptionsPanel
                    provider={provider}
                    action={action}
                    onActionChange={handleSelectAction}
                    optionId={activeOption.id}
                    onOptionChange={setOptionId}
                    isDark={isDark}
                    lang={lang}
                  />
                </div>

                <div className="lg:col-span-5 lg:sticky lg:top-6">
                  <ResultCard
                    provider={provider}
                    action={action}
                    direction={direction}
                    isDark={isDark}
                    lang={lang}
                    result={calcResult}
                    warnings={warnings}
                  />
                </div>
              </div>
            )}
          </main>
        )}

        <footer className="mt-auto pt-5 pb-2 text-center">
          <p className="text-[11px] text-ink-3 leading-relaxed">{t.footerDisclaimer}</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
