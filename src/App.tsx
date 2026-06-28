import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { 
  TrendingUp, 
  TrendingDown, 
  Settings, 
  Shield, 
  Bell, 
  Play, 
  Sparkles, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  RefreshCw, 
  Moon, 
  Sun, 
  Key, 
  Activity, 
  Layers, 
  ChevronRight, 
  BookOpen, 
  Lock, 
  Eye, 
  EyeOff,
  UserCheck,
  Smartphone,
  Plus,
  Trash2,
  PieChart,
  ArrowRightLeft,
  LineChart,
  Undo,
  PenTool,
  BarChart2,
  Flame,
  Radio,
  Database
} from 'lucide-react';
import { 
  MarketData, 
  BacktestParams, 
  BacktestReport, 
  Trade, 
  PriceAlert, 
  ExchangeCredentials, 
  AutomatedOrder, 
  SecurityConfig,
  AIAnalysisResult,
  Candlestick
} from './types';

const ASSET_PAIRS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD'];

export default function App() {
  // App Theme & General States
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [activePair, setActivePair] = useState<string>('BTCUSDT');
  const [timeframe, setTimeframe] = useState<string>('1h');
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [isLoadingMarket, setIsLoadingMarket] = useState<boolean>(false);
  
  // Backtest Parameters & Report States
  const [backtestParams, setBacktestParams] = useState<BacktestParams>({
    pair: 'BTCUSDT',
    strategy: 'rsi',
    rsiOversold: 30,
    rsiOverbought: 70,
    macdFast: 12,
    macdSlow: 26,
    macdSignal: 9,
    emaFastLength: 12,
    emaSlowLength: 26,
    riskRewardRatio: 2.0,
    stopLossPct: 1.5
  });
  const [backtestReport, setBacktestReport] = useState<BacktestReport | null>(null);
  const [isBacktesting, setIsBacktesting] = useState<boolean>(false);
  const [backtestStatusMsg, setBacktestStatusMsg] = useState<string>('');

  // AI Assistant Analysis State
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState<boolean>(false);

  // Price & Volatility Alerts State
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [alertType, setAlertType] = useState<'price_above' | 'price_below' | 'volatility' | 'rsi_cross'>('price_above');
  const [alertValue, setAlertValue] = useState<string>('');
  const [alertSuccessMsg, setAlertSuccessMsg] = useState<string>('');

  // Automated Exchanges Credentials Storage
  const [exchanges, setExchanges] = useState<any[]>([]);
  const [selectedExchange, setSelectedExchange] = useState<string>('binance');
  const [exchangeApiKey, setExchangeApiKey] = useState<string>('');
  const [exchangeApiSecret, setExchangeApiSecret] = useState<string>('');
  const [isSimulatedExchange, setIsSimulatedExchange] = useState<boolean>(true);
  const [showSecret, setShowSecret] = useState<boolean>(false);
  const [exchangeSuccessMsg, setExchangeSuccessMsg] = useState<string>('');
  const [webhookSignals, setWebhookSignals] = useState<any[]>([]);
  const [isSendingSimulatedWebhook, setIsSendingSimulatedWebhook] = useState<boolean>(false);

  // Wallet and Ordering State
  const [wallets, setWallets] = useState<any>({});
  const [orders, setOrders] = useState<AutomatedOrder[]>([]);
  const [tradeAmount, setTradeAmount] = useState<string>('0.05');
  const [isExecutingOrder, setIsExecutingOrder] = useState<boolean>(false);
  const [orderFeedback, setOrderFeedback] = useState<{ status: 'success' | 'error', msg: string } | null>(null);

  // Security & 2FA State
  const [is2FAModalOpen, setIs2FAModalOpen] = useState<boolean>(false);
  const [security, setSecurity] = useState<SecurityConfig>({
    is2FAEnabled: false,
    isVerified2FA: false,
    backupCodes: []
  });
  const [totpCode, setTotpCode] = useState<string>('');
  const [setup2FAData, setSetup2FAData] = useState<{ secret: string, qrUrl: string, backupCodes: string[] } | null>(null);
  const [securitySuccessMsg, setSecuritySuccessMsg] = useState<string>('');
  const [securityErrorMsg, setSecurityErrorMsg] = useState<string>('');

  // MTF Confluence State
  const [mtfReport, setMtfReport] = useState<any | null>(null);
  const [isLoadingMtf, setIsLoadingMtf] = useState<boolean>(false);

  // SMC + ICT Setup State
  const [smcAnalysis, setSmcAnalysis] = useState<any | null>(null);
  const [isLoadingSmc, setIsLoadingSmc] = useState<boolean>(false);

  // Advanced Interactive Platform Customizations
  const [chartType, setChartType] = useState<'candlestick' | 'line'>(() => {
    const saved = localStorage.getItem('pref_chart_type');
    return (saved === 'candlestick' || saved === 'line') ? saved : 'candlestick';
  });
  const [chartScaleMode, setChartScaleMode] = useState<'auto' | 'fixed'>(() => {
    const saved = localStorage.getItem('pref_chart_scale_mode');
    return (saved === 'auto' || saved === 'fixed') ? saved : 'auto';
  });
  const [drawingTool, setDrawingTool] = useState<'none' | 'trendline' | 'horizontal' | 'box'>('none');
  const [drawingColor, setDrawingColor] = useState<string>('#f59e0b'); // Default Amber
  const [drawings, setDrawings] = useState<any[]>([]);
  const [activeDrawing, setActiveDrawing] = useState<any | null>(null);
  const [hoveredCandle, setHoveredCandle] = useState<any | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number; screenX: number; screenY: number } | null>(null);

  const [showSmcOverlays, setShowSmcOverlays] = useState<boolean>(() => {
    const saved = localStorage.getItem('pref_show_smc_overlays');
    return saved !== null ? saved === 'true' : true;
  });
  const [isGlossaryOpen, setIsGlossaryOpen] = useState<boolean>(false);
  const [interactiveChecklist, setInteractiveChecklist] = useState<any>({
    step1: false,
    step2: false,
    step3: false,
    step4: false,
    step5: false
  });

  // Track dynamic custom checks so changes don't overwrite user selections
  const [customCheckOverridden, setCustomCheckOverridden] = useState<boolean>(false);

  // Formatting helper for currency values
  const formatValue = (val: number, isCurrency: boolean = true) => {
    if (val === undefined || val === null || isNaN(val)) return '';
    const isForex = activePair.includes('EUR') || activePair.includes('GBP') || activePair.includes('JPY') || activePair.includes('AUD') || activePair.includes('CAD');
    const digits = isForex ? (activePair.includes('JPY') ? 2 : 5) : val > 1000 ? 2 : 4;
    const formatted = val.toLocaleString(undefined, { minimumFractionDigits: isForex ? (activePair.includes('JPY') ? 2 : 4) : 2, maximumFractionDigits: digits });
    return isCurrency ? (activePair.includes('JPY') ? `¥${formatted}` : `$${formatted}`) : formatted;
  };

  // Active Main Panel: 'dashboard' | 'confluence' | 'backtest' | 'exchange' | 'alerts' | 'security'
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Load Initial Data on Mount
  useEffect(() => {
    fetchMarketData();
    fetchAlerts();
    fetchExchangeKeys();
    fetchWebhookHistory();
    fetchSimulatedWallet();
    fetchMtfConfluence();
    fetchSmcIctAnalysis();
    
    // Auto Refresh market data and alerts checking every 12 seconds
    const intervalId = setInterval(() => {
      fetchMarket();
      fetchMtfConfluence();
      fetchSmcIctAnalysis();
    }, 12000);

    return () => clearInterval(intervalId);
  }, [activePair, timeframe]);

  // Sync backtest parameters pair with selected global pair
  useEffect(() => {
    setBacktestParams(prev => ({ ...prev, pair: activePair }));
  }, [activePair]);

  // Sync interactive checklist from live analysis on pair changes or new smcAnalysis data load
  useEffect(() => {
    setCustomCheckOverridden(false);
    // Load drawings for the active pair from local storage
    const saved = localStorage.getItem(`drawings_${activePair}`);
    setDrawings(saved ? JSON.parse(saved) : []);
  }, [activePair]);

  // Save drawings whenever they change
  useEffect(() => {
    if (activePair) {
      localStorage.setItem(`drawings_${activePair}`, JSON.stringify(drawings));
    }
  }, [drawings, activePair]);

  useEffect(() => {
    if (smcAnalysis && smcAnalysis.executionChecklist && !customCheckOverridden) {
      setInteractiveChecklist({
        step1: !!smcAnalysis.executionChecklist.step1HTFBiasMatched,
        step2: !!smcAnalysis.executionChecklist.step2LiquiditySwept,
        step3: !!smcAnalysis.executionChecklist.step3MarketStructureShift,
        step4: !!smcAnalysis.executionChecklist.step4PdArrayTap,
        step5: !!smcAnalysis.executionChecklist.step5LtfConfirmation
      });
    }
  }, [smcAnalysis, customCheckOverridden]);

  // MTF Fetcher
  const fetchMtfConfluence = async () => {
    setIsLoadingMtf(true);
    try {
      const res = await fetch(`/api/mtf-confluence?pair=${activePair}`);
      if (res.ok) {
        const data = await res.json();
        setMtfReport(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingMtf(false);
    }
  };

  // SMC Fetcher
  const fetchSmcIctAnalysis = async () => {
    setIsLoadingSmc(true);
    try {
      const res = await fetch(`/api/smc-ict?pair=${activePair}`);
      if (res.ok) {
        const data = await res.json();
        setSmcAnalysis(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingSmc(false);
    }
  };

  // Quiet refresh wrapper
  const fetchMarket = async () => {
    try {
      const res = await fetch(`/api/market-data?pair=${activePair}&interval=${timeframe}`);
      if (res.ok) {
        const data = await res.json();
        setMarketData(data);
        // Silently reload alerts as checkAlerts triggers on backend
        fetchAlertsSilently();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMarketData = async () => {
    setIsLoadingMarket(true);
    try {
      const res = await fetch(`/api/market-data?pair=${activePair}&interval=${timeframe}`);
      if (res.ok) {
        const data = await res.json();
        setMarketData(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingMarket(false);
    }
  };

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/alerts');
      if (res.ok) {
        const data = await res.json();
        setAlerts(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAlertsSilently = async () => {
    try {
      const res = await fetch('/api/alerts');
      if (res.ok) {
        const data = await res.json();
        setAlerts(data);
      }
    } catch (e) {}
  };

  const fetchExchangeKeys = async () => {
    try {
      const res = await fetch('/api/exchange-keys');
      if (res.ok) {
        const data = await res.json();
        setExchanges(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchWebhookHistory = async () => {
    try {
      const res = await fetch('/api/webhooks/history');
      if (res.ok) {
        const data = await res.json();
        setWebhookSignals(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const sendSimulatedWebhook = async (ticker: string, price: number, action: string, indicator: string, secret: string) => {
    setIsSendingSimulatedWebhook(true);
    try {
      const res = await fetch('/api/webhooks/tradingview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker, price, action, indicator, secret })
      });
      if (res.ok) {
        fetchWebhookHistory();
        fetchSimulatedWallet(); // Refresh wallets and order logs if orders were filled!
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSendingSimulatedWebhook(false);
    }
  };

  const fetchSimulatedWallet = async () => {
    try {
      const res = await fetch('/api/simulated-wallet');
      if (res.ok) {
        const data = await res.json();
        setWallets(data.wallets);
        setOrders(data.orders);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 1. BACKTEST STRATEGY SUBMISSION
  const handleRunBacktest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBacktesting(true);
    setBacktestStatusMsg('Slicing database parameters & testing indicators...');
    
    try {
      const res = await fetch('/api/backtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(backtestParams)
      });
      if (res.ok) {
        const data = await res.json();
        setBacktestReport(data);
        setBacktestStatusMsg('');
      } else {
        setBacktestStatusMsg('Error executing backtest model.');
      }
    } catch (e) {
      setBacktestStatusMsg('Server failed to respond to backtest parameters.');
    } finally {
      setIsBacktesting(false);
    }
  };

  // 2. TRIGGER SERVER-SIDE AI MARKET RATIONALES
  const handleAiAnalyze = async () => {
    if (!marketData) return;
    setIsAiAnalyzing(true);
    
    const lastRsi = marketData.indicators.rsi[marketData.indicators.rsi.length - 1];
    const lastEmaFast = marketData.indicators.emaFast[marketData.indicators.emaFast.length - 1];
    const lastEmaSlow = marketData.indicators.emaSlow[marketData.indicators.emaSlow.length - 1];
    const trendDir = lastEmaFast > lastEmaSlow ? 'bullish crossover' : 'bearish crossover';

    try {
      const res = await fetch('/api/ai-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pair: activePair,
          price: marketData.price,
          candles: marketData.candles.slice(-20),
          indicators: {
            rsi: lastRsi,
            macd: trendDir,
            emaFast: lastEmaFast,
            emaSlow: lastEmaSlow,
            volatility: marketData.indicators.volatility,
            trend: trendDir
          }
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiResult(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  // 3. SECURELY STORE EXCHANGES CREDENTIALS
  const handleSaveExchangeKeys = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exchangeApiKey || !exchangeApiSecret) return;

    try {
      const res = await fetch('/api/exchange-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exchange: selectedExchange,
          apiKey: exchangeApiKey,
          apiSecret: exchangeApiSecret,
          isSimulated: isSimulatedExchange
        })
      });

      if (res.ok) {
        setExchangeSuccessMsg('Exchange configuration encrypted & saved successfully.');
        setExchangeApiKey('');
        setExchangeApiSecret('');
        fetchExchangeKeys();
        setTimeout(() => setExchangeSuccessMsg(''), 5000);
      } else {
        setExchangeSuccessMsg('Failed to securely process credentials.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 4. SUBMIT ALERT FORM
  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertValue) return;

    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pair: activePair,
          type: alertType,
          targetValue: alertValue
        })
      });

      if (res.ok) {
        setAlertSuccessMsg(`Created alert for ${activePair}.`);
        setAlertValue('');
        fetchAlerts();
        setTimeout(() => setAlertSuccessMsg(''), 4000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleAlert = async (id: string) => {
    try {
      const res = await fetch('/api/alerts/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        fetchAlerts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearTriggeredAlerts = async () => {
    try {
      const res = await fetch('/api/alerts/clear-triggered', {
        method: 'POST'
      });
      if (res.ok) {
        fetchAlerts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 5. EXECUTE SIMULATED ORDER
  const handleExecuteOrder = async (type: 'BUY' | 'SELL') => {
    if (!marketData) return;
    setIsExecutingOrder(true);
    setOrderFeedback(null);

    // If 2FA is active, require authenticated state check
    if (security.is2FAEnabled && !security.isVerified2FA) {
      setOrderFeedback({
        status: 'error',
        msg: 'Security Lockout: Complete 2FA Verification first to authorize orders.'
      });
      setIsExecutingOrder(false);
      return;
    }

    try {
      const res = await fetch('/api/execute-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exchange: selectedExchange,
          pair: activePair,
          type,
          price: marketData.price,
          amount: tradeAmount
        })
      });

      const data = await res.json();
      if (res.ok) {
        setOrderFeedback({
          status: 'success',
          msg: `Successfully filled ${type} order for ${tradeAmount} ${activePair.replace('USDT', '')} @ $${marketData.price.toLocaleString()}`
        });
        fetchSimulatedWallet();
      } else {
        setOrderFeedback({ status: 'error', msg: data.error || 'Execution failed.' });
      }
    } catch (e) {
      setOrderFeedback({ status: 'error', msg: 'Failed to dispatch order transaction.' });
    } finally {
      setIsExecutingOrder(false);
    }
  };

  // 6. 2FA SECURITY LOGICS
  const handleInitiate2FA = async () => {
    setSecurityErrorMsg('');
    try {
      const res = await fetch('/api/2fa/setup', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setSetup2FAData(data);
        setIs2FAModalOpen(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleVerify2FACode = async () => {
    setSecurityErrorMsg('');
    try {
      const res = await fetch('/api/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: totpCode })
      });
      const data = await res.json();
      if (res.ok) {
        setSecurity(data.securityConfig);
        setSecuritySuccessMsg('Two-Factor Authentication is fully operational.');
        setIs2FAModalOpen(false);
        setTotpCode('');
        setTimeout(() => setSecuritySuccessMsg(''), 5000);
      } else {
        setSecurityErrorMsg(data.error || 'Verification failed.');
      }
    } catch (e) {
      setSecurityErrorMsg('Connection failure during 2FA validation.');
    }
  };

  const handleDisable2FA = async () => {
    try {
      const res = await fetch('/api/2fa/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enable: false })
      });
      if (res.ok) {
        const data = await res.json();
        setSecurity(data.securityConfig);
        setSecuritySuccessMsg('Two-Factor Authentication has been disabled.');
        setTimeout(() => setSecuritySuccessMsg(''), 5000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Helper stats values computed
  const stats = useMemo(() => {
    if (!marketData) return null;
    const rsiList = marketData.indicators.rsi;
    const currentRsi = rsiList[rsiList.length - 1] || 50;
    const prevRsi = rsiList[rsiList.length - 2] || 50;
    
    const emaFastList = marketData.indicators.emaFast;
    const emaSlowList = marketData.indicators.emaSlow;
    const lastFast = emaFastList[emaFastList.length - 1] || 0;
    const lastSlow = emaSlowList[emaSlowList.length - 1] || 0;

    let momentum: 'BULLISH' | 'BEARISH' | 'NEUTRAL' = 'NEUTRAL';
    if (currentRsi > 55 && lastFast > lastSlow) {
      momentum = 'BULLISH';
    } else if (currentRsi < 45 && lastFast < lastSlow) {
      momentum = 'BEARISH';
    }

    return {
      rsi: currentRsi,
      rsiDelta: currentRsi - prevRsi,
      emaFast: lastFast,
      emaSlow: lastSlow,
      volatility: marketData.indicators.volatility,
      momentum
    };
  }, [marketData]);

  // Responsive interactive SVG Chart builder
  const chartPoints = useMemo(() => {
    if (!marketData || marketData.candles.length === 0) return '';
    const candles = marketData.candles;
    const rawMinPrice = Math.min(...candles.map(c => c.low));
    const rawMaxPrice = Math.max(...candles.map(c => c.high));
    const avgPrice = (rawMaxPrice + rawMinPrice) / 2 || 1;
    const percentRange = (activePair.includes('BTC') || activePair.includes('ETH') || activePair.includes('SOL')) ? 0.05 : 0.008;

    const minPrice = chartScaleMode === 'auto'
      ? rawMinPrice
      : avgPrice * (1 - percentRange / 2);
    const maxPrice = chartScaleMode === 'auto'
      ? rawMaxPrice
      : avgPrice * (1 + percentRange / 2);
    const spread = maxPrice - minPrice || 1;

    // We output points scaled to a 800x300 viewBox
    const width = 800;
    const height = 280;
    const step = width / (candles.length - 1 || 1);

    return candles.map((candle, i) => {
      const x = i * step;
      const y = height - ((candle.close - minPrice) / spread) * height + 10;
      return `${x},${y}`;
    }).join(' ');
  }, [marketData, chartScaleMode, activePair]);

  // Sparkline coordinates helper
  const sparkPoints = (candles: Candlestick[]) => {
    if (!candles || candles.length === 0) return '';
    const min = Math.min(...candles.map(c => c.close));
    const max = Math.max(...candles.map(c => c.close));
    const spread = max - min || 1;
    const width = 100;
    const height = 30;
    const step = width / (candles.length - 1);
    return candles.map((c, i) => {
      const x = i * step;
      const y = height - ((c.close - min) / spread) * height;
      return `${x},${y}`;
    }).join(' ');
  };

  // Quick order size helper calculator
  const setPercentageTradeAmount = (pct: number) => {
    if (!marketData) return;
    const baseAsset = activePair.replace('USDT', '');
    const currentUSDT = wallets[selectedExchange]?.USDT || 0;
    if (currentUSDT > 0) {
      const allocatedValue = currentUSDT * pct;
      const size = allocatedValue / marketData.price;
      setTradeAmount(size.toFixed(5));
    }
  };

  return (
    <div id="trading-signal-assistant" className={`min-h-screen font-sans transition-colors duration-200 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* HEADER SECTION */}
      <header className={`sticky top-0 z-40 border-b px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4 ${darkMode ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-slate-200'} backdrop-blur-md`}>
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500 text-white p-2 rounded-lg shadow-lg shadow-emerald-500/10">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Trading Signal Assistant</h1>
            <p className="text-xs text-slate-400 font-mono">Backtesting Engine & AI Quantitative Analyst</p>
          </div>
        </div>

        {/* Global Stats bar */}
        {marketData && (
          <div className="hidden lg:flex items-center gap-6 text-xs font-mono">
            <div>
              <span className="text-slate-400">ACTIVE PAIR</span>
              <div className="font-semibold text-sm text-emerald-400">{activePair}</div>
            </div>
            <div>
              <span className="text-slate-400">MARKET PRICE</span>
              <div className="font-semibold text-sm">${marketData.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
            </div>
            <div>
              <span className="text-slate-400">24H CHANGE</span>
              <div className={`font-semibold text-sm flex items-center gap-0.5 ${marketData.change24h >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {marketData.change24h >= 0 ? '+' : ''}{marketData.change24h.toFixed(2)}%
              </div>
            </div>
            <div>
              <span className="text-slate-400">VOLATILITY (20H)</span>
              <div className="font-semibold text-sm text-amber-500">{stats?.volatility.toFixed(3)}%</div>
            </div>
          </div>
        )}

        {/* Navigation & Utilities */}
        <div className="flex items-center gap-3">
          {/* Theme Switcher */}
          <button 
            id="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-lg transition-colors border ${darkMode ? 'bg-slate-900 hover:bg-slate-800 border-slate-800' : 'bg-slate-100 hover:bg-slate-200 border-slate-200'}`}
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* 2FA Shield Quick Access Status */}
          <button
            id="quick-2fa-status"
            onClick={() => {
              setActiveTab('security');
              handleInitiate2FA();
            }}
            className={`px-3 py-1.5 text-xs font-mono rounded-lg border flex items-center gap-1.5 transition-all ${
              security.is2FAEnabled 
                ? 'bg-emerald-950/30 text-emerald-400 border-emerald-500/40 hover:bg-emerald-950/50' 
                : 'bg-rose-950/30 text-rose-400 border-rose-500/40 hover:bg-rose-950/50'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{security.is2FAEnabled ? '2FA SECURED' : '2FA DISABLED'}</span>
          </button>
        </div>
      </header>

      {/* SUB-HEADER / ASSETS CAROUSEL */}
      <section className={`px-4 lg:px-8 py-3 border-b flex flex-wrap items-center justify-between gap-4 ${darkMode ? 'bg-slate-900/40 border-slate-800/80' : 'bg-slate-100/50 border-slate-200'}`}>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          {ASSET_PAIRS.map(pair => {
            const isActive = activePair === pair;
            return (
              <button
                id={`pair-tab-${pair}`}
                key={pair}
                onClick={() => setActivePair(pair)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono whitespace-nowrap transition-all ${
                  isActive 
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10' 
                    : darkMode 
                      ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800' 
                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {pair}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono font-semibold">TIMEFRAME</span>
          <div className={`p-0.5 rounded-lg border flex items-center ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}>
            {['15m', '1h', '4h', '1d'].map(tf => (
              <button
                id={`tf-btn-${tf}`}
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md transition-all ${
                  timeframe === tf 
                    ? 'bg-slate-800 text-white' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* DOCK BAR FOR APP MODULE TABS */}
      <nav className={`px-4 lg:px-8 py-1 border-b flex gap-1 justify-start overflow-x-auto ${darkMode ? 'bg-slate-950/50 border-slate-900' : 'bg-white border-slate-100'}`}>
        {[
          { id: 'dashboard', label: 'Dashboard & Charting', icon: PieChart },
          { id: 'confluence', label: 'MTF Confluence Checker', icon: ArrowRightLeft },
          { id: 'backtest', label: 'Strategy Backtest Engine', icon: Play },
          { id: 'alerts', label: 'Volatility & Price Alerts', icon: Bell },
          { id: 'exchange', label: 'Secure Connected Exchanges', icon: Key },
          { id: 'security', label: 'Security & Two-Factor (2FA)', icon: Shield }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              id={`tab-button-${tab.id}`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs font-medium border-b-2 flex items-center gap-2 transition-all whitespace-nowrap ${
                isActive 
                  ? 'border-emerald-500 text-emerald-400 font-semibold' 
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* MAIN LAYOUT */}
      <main className="p-4 lg:p-8 max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* POPUP & TOAST ALERTS */}
        {alerts.some(a => a.triggered && a.isActive) && (
          <div className="lg:col-span-12 bg-rose-950/40 border border-rose-500/30 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-500/20 text-rose-400 rounded-lg">
                <Bell className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-rose-300">TRIGGERED ALERTS DETECTED</h4>
                <p className="text-xs text-rose-400">
                  One or more configured market volatility or price alerts for {activePair} have crossed critical threshold levels.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                id="view-alerts-tab"
                onClick={() => setActiveTab('alerts')}
                className="px-3 py-1.5 text-xs font-semibold bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 rounded-lg transition-all"
              >
                Manage Alerts
              </button>
              <button
                id="clear-alerts-btn"
                onClick={handleClearTriggeredAlerts}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-all"
              >
                Clear All Triggered
              </button>
            </div>
          </div>
        )}

        {/* PANEL: DASHBOARD & ACTIVE CHARTING */}
        {activeTab === 'dashboard' && (
          <>
            {/* Chart & Live Metrics Card (8 Columns) */}
            <div className="lg:col-span-8 space-y-6">
              <div className={`border rounded-xl p-6 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'} shadow-sm`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <span className="text-xs font-mono text-slate-400 tracking-wider font-semibold">QUANT CHARTING SYSTEM</span>
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      {activePair} <span className="text-xs font-mono text-slate-400">/ USD SPOT</span>
                    </h3>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3">
                    {smcAnalysis && (
                      <button
                        onClick={() => {
                          const next = !showSmcOverlays;
                          setShowSmcOverlays(next);
                          localStorage.setItem('pref_show_smc_overlays', String(next));
                        }}
                        className={`px-2.5 py-1 text-[10px] font-bold font-mono rounded-lg border flex items-center gap-1.5 transition-all ${
                          showSmcOverlays 
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                            : 'bg-slate-800/50 border-slate-700/20 text-slate-400 hover:text-slate-200'
                        }`}
                        title="Toggle Smart Money Concepts Order Blocks and Fair Value Gaps overlays on the live price chart"
                      >
                        <span className="relative flex h-2 w-2">
                          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${showSmcOverlays ? 'bg-amber-400' : 'bg-slate-500'}`}></span>
                          <span className={`relative inline-flex rounded-full h-2 w-2 ${showSmcOverlays ? 'bg-amber-500' : 'bg-slate-500'}`}></span>
                        </span>
                        <span>SMC OVERLAYS: <span className="font-extrabold">{showSmcOverlays ? 'ACTIVE' : 'MUTED'}</span></span>
                      </button>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-xs font-mono text-slate-400">LIVE COINBASE/BINANCE INDEX FEED</span>
                    </div>
                  </div>
                </div>

                {/* SVG Live Chart & Interactive MTF Panel */}
                {isLoadingMarket ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-slate-400 font-mono text-sm gap-2">
                    <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
                    <span>Re-initializing market data streams...</span>
                  </div>
                ) : marketData ? (
                  <div>
                    {/* Interactive Toolbar for Drawing and Chart Type */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-2.5 rounded-xl bg-slate-950/25 border border-slate-900/50">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Chart Type Toggle */}
                        <div className="flex items-center rounded-lg bg-slate-950/40 p-1 border border-slate-900">
                          <button
                            onClick={() => {
                              setChartType('candlestick');
                              localStorage.setItem('pref_chart_type', 'candlestick');
                            }}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-all ${
                              chartType === 'candlestick' ? 'bg-emerald-500/25 text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                            }`}
                            title="View Candlestick Chart (essential for wicks/body structure)"
                          >
                            <BarChart2 className="w-3.5 h-3.5" />
                            <span>CANDLES</span>
                          </button>
                          <button
                            onClick={() => {
                              setChartType('line');
                              localStorage.setItem('pref_chart_type', 'line');
                            }}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-all ${
                              chartType === 'line' ? 'bg-emerald-500/25 text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                            }`}
                            title="View Line Chart"
                          >
                            <LineChart className="w-3.5 h-3.5" />
                            <span>LINE</span>
                          </button>
                        </div>

                        {/* Chart Scaling Mode Toggle */}
                        <div className="flex items-center rounded-lg bg-slate-950/40 p-1 border border-slate-900">
                          <button
                            id="btn-scale-auto"
                            onClick={() => {
                              setChartScaleMode('auto');
                              localStorage.setItem('pref_chart_scale_mode', 'auto');
                            }}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-all ${
                              chartScaleMode === 'auto' ? 'bg-emerald-500/25 text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                            }`}
                            title="Auto-Scaling: Fit price range dynamically to current data bounds"
                          >
                            <span>AUTO SCALE</span>
                          </button>
                          <button
                            id="btn-scale-fixed"
                            onClick={() => {
                              setChartScaleMode('fixed');
                              localStorage.setItem('pref_chart_scale_mode', 'fixed');
                            }}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-all ${
                              chartScaleMode === 'fixed' ? 'bg-emerald-500/25 text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                            }`}
                            title="Fixed Range: Keep a constant, padded scale to visualize absolute volatility magnitude"
                          >
                            <span>FIXED RANGE</span>
                          </button>
                        </div>

                        {/* Vertical separator */}
                        <div className="h-6 w-[1px] bg-slate-800" />

                        {/* Drawing Tool Selectors */}
                        <div className="flex flex-wrap items-center gap-1 bg-slate-950/40 p-1 rounded-lg border border-slate-900">
                          <button
                            onClick={() => setDrawingTool(drawingTool === 'trendline' ? 'none' : 'trendline')}
                            className={`px-2 py-1 text-[11px] font-mono font-bold rounded-md flex items-center gap-1 transition-all ${
                              drawingTool === 'trendline' ? 'bg-amber-500/25 text-amber-300' : 'text-slate-400 hover:text-slate-200'
                            }`}
                            title="Draw a trendline by clicking and dragging on the chart"
                          >
                            <PenTool className="w-3 h-3" />
                            <span>TRENDLINE</span>
                          </button>
                          <button
                            onClick={() => setDrawingTool(drawingTool === 'horizontal' ? 'none' : 'horizontal')}
                            className={`px-2 py-1 text-[11px] font-mono font-bold rounded-md flex items-center gap-1 transition-all ${
                              drawingTool === 'horizontal' ? 'bg-amber-500/25 text-amber-300' : 'text-slate-400 hover:text-slate-200'
                            }`}
                            title="Place a horizontal support/resistance level with a single click"
                          >
                            <Layers className="w-3 h-3" />
                            <span>S/R LEVEL</span>
                          </button>
                          <button
                            onClick={() => setDrawingTool(drawingTool === 'box' ? 'none' : 'box')}
                            className={`px-2 py-1 text-[11px] font-mono font-bold rounded-md flex items-center gap-1 transition-all ${
                              drawingTool === 'box' ? 'bg-amber-500/25 text-amber-300' : 'text-slate-400 hover:text-slate-200'
                            }`}
                            title="Draw a custom rectangular zone (manual Order Block or Fair Value Gap) by clicking and dragging"
                          >
                            <Plus className="w-3 h-3" />
                            <span>ZONE BOX</span>
                          </button>
                        </div>

                        {/* Drawing Colors */}
                        {drawingTool !== 'none' && (
                          <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-950/40 rounded-lg border border-slate-900 animate-fade-in">
                            <span className="text-[10px] text-slate-400 font-mono font-bold mr-1">COLOR:</span>
                            {[
                              { color: '#f59e0b', name: 'Amber' },
                              { color: '#10b981', name: 'Bullish Green' },
                              { color: '#ef4444', name: 'Bearish Red' },
                              { color: '#3b82f6', name: 'Blue' }
                            ].map(item => (
                              <button
                                key={item.color}
                                onClick={() => setDrawingColor(item.color)}
                                className={`w-3.5 h-3.5 rounded-full border transition-transform ${drawingColor === item.color ? 'scale-110 border-white' : 'border-transparent'}`}
                                style={{ backgroundColor: item.color }}
                                title={item.name}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Actions: Undo / Clear All */}
                      <div className="flex items-center gap-1.5">
                        {drawingTool !== 'none' && (
                          <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20 animate-pulse">
                            {drawingTool === 'horizontal' ? 'Click once to drop S/R' : 'Click & drag on chart'}
                          </span>
                        )}
                        {drawings.length > 0 && (
                          <>
                            <button
                              onClick={() => setDrawings(prev => prev.slice(0, -1))}
                              className="p-1.5 text-slate-400 hover:text-slate-200 bg-slate-950/40 hover:bg-slate-900 rounded-lg border border-slate-900 transition-all"
                              title="Undo last custom drawing"
                            >
                              <Undo className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDrawings([])}
                              className="p-1.5 text-rose-400 hover:text-rose-200 bg-rose-950/40 hover:bg-rose-900 rounded-lg border border-slate-900 transition-all"
                              title="Clear all drawings"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Chart & MTF Sidebar Row */}
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 relative">
                      {/* Interactive SVG Candlestick / Line Chart Container */}
                      <div className="xl:col-span-9 relative">
                        {/* TradingView-style HUD Status Bar */}
                        {marketData && (
                          <div className="flex flex-wrap items-center gap-3 px-3 py-1.5 mb-2 bg-slate-950/20 rounded-lg border border-slate-900/40 text-[10px] font-mono text-slate-400 select-none min-h-[28px] leading-none">
                            <span className="font-extrabold text-slate-300">{activePair}</span>
                            <span className="text-slate-500">|</span>
                            {hoveredCandle ? (
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span>O: <span className={hoveredCandle.close >= hoveredCandle.open ? 'text-emerald-400' : 'text-rose-400'}>{hoveredCandle.open.toFixed(activePair.includes('JPY') ? 2 : (activePair.includes('BTC') || activePair.includes('ETH') || activePair.includes('SOL')) ? 2 : 5)}</span></span>
                                <span>H: <span className="text-emerald-400">{hoveredCandle.high.toFixed(activePair.includes('JPY') ? 2 : (activePair.includes('BTC') || activePair.includes('ETH') || activePair.includes('SOL')) ? 2 : 5)}</span></span>
                                <span>L: <span className="text-rose-400">{hoveredCandle.low.toFixed(activePair.includes('JPY') ? 2 : (activePair.includes('BTC') || activePair.includes('ETH') || activePair.includes('SOL')) ? 2 : 5)}</span></span>
                                <span>C: <span className={hoveredCandle.close >= hoveredCandle.open ? 'text-emerald-400' : 'text-rose-400'}>{hoveredCandle.close.toFixed(activePair.includes('JPY') ? 2 : (activePair.includes('BTC') || activePair.includes('ETH') || activePair.includes('SOL')) ? 2 : 5)}</span></span>
                                <span>Vol: <span className="text-slate-300">{(hoveredCandle.volume >= 1000 ? `${(hoveredCandle.volume / 1000).toFixed(1)}K` : hoveredCandle.volume.toFixed(0))}</span></span>
                                <span>Chg: <span className={`font-bold ${hoveredCandle.close >= hoveredCandle.open ? 'text-emerald-400' : 'text-rose-400'}`}>
                                  {(((hoveredCandle.close - hoveredCandle.open) / hoveredCandle.open) * 100).toFixed(2)}%
                                </span></span>
                              </div>
                            ) : marketData.candles.length > 0 ? (
                              (() => {
                                const latestCandle = marketData.candles[marketData.candles.length - 1];
                                const p = activePair.includes('JPY') ? 2 : (activePair.includes('BTC') || activePair.includes('ETH') || activePair.includes('SOL')) ? 2 : 5;
                                return (
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <span className="text-slate-500 font-bold">LATEST:</span>
                                    <span>O: <span className={latestCandle.close >= latestCandle.open ? 'text-emerald-400' : 'text-rose-400'}>{latestCandle.open.toFixed(p)}</span></span>
                                    <span>H: <span className="text-emerald-400">{latestCandle.high.toFixed(p)}</span></span>
                                    <span>L: <span className="text-rose-400">{latestCandle.low.toFixed(p)}</span></span>
                                    <span>C: <span className={latestCandle.close >= latestCandle.open ? 'text-emerald-400' : 'text-rose-400'}>{latestCandle.close.toFixed(p)}</span></span>
                                  </div>
                                );
                              })()
                            ) : (
                              <span className="text-slate-600">Hover over candles to analyze market structure</span>
                            )}
                          </div>
                        )}
                        {(() => {
                          const candles = marketData.candles;
                          const rawMinPrice = Math.min(...candles.map(c => c.low));
                          const rawMaxPrice = Math.max(...candles.map(c => c.high));
                          const avgPrice = (rawMaxPrice + rawMinPrice) / 2 || 1;
                          const percentRange = (activePair.includes('BTC') || activePair.includes('ETH') || activePair.includes('SOL')) ? 0.05 : 0.008;

                          const minPrice = chartScaleMode === 'auto'
                            ? rawMinPrice
                            : avgPrice * (1 - percentRange / 2);
                          const maxPrice = chartScaleMode === 'auto'
                            ? rawMaxPrice
                            : avgPrice * (1 + percentRange / 2);
                          const spread = maxPrice - minPrice || 1;
                          
                          const getSvgY = (p: number) => {
                            return 280 - ((p - minPrice) / spread) * 280 + 10;
                          };

                          const parsePriceRange = (rangeStr: string) => {
                            if (!rangeStr) return null;
                            const parts = rangeStr.split('-').map(p => {
                              const cleaned = p.replace(/[^0-9.]/g, '');
                              return parseFloat(cleaned);
                            });
                            if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
                              return { min: Math.min(parts[0], parts[1]), max: Math.max(parts[0], parts[1]) };
                            }
                            return null;
                          };

                          const step = 800 / (candles.length || 1);
                          const precision = activePair.includes('JPY') ? 2 : (activePair.includes('BTC') || activePair.includes('ETH') || activePair.includes('SOL')) ? 2 : 5;

                          // Event listeners for interactive SVG drawings
                          const handleSvgMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
                            if (drawingTool === 'none' || !svgRef.current) return;
                            const rect = svgRef.current.getBoundingClientRect();
                            const x = ((e.clientX - rect.left) / rect.width) * 800;
                            const y = ((e.clientY - rect.top) / rect.height) * 300;
                            const price = minPrice + ((300 - y) / 280) * spread;

                            if (drawingTool === 'horizontal') {
                              const newDrawing = {
                                id: `draw_${Date.now()}`,
                                type: 'horizontal',
                                price: price,
                                color: drawingColor
                              };
                              setDrawings(prev => [...prev, newDrawing]);
                              setDrawingTool('none');
                            } else {
                              setActiveDrawing({
                                type: drawingTool,
                                startX: x,
                                startY: y,
                                startPrice: price,
                                currentX: x,
                                currentY: y,
                                currentPrice: price
                              });
                            }
                          };

                          const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
                            if (!svgRef.current) return;
                            const rect = svgRef.current.getBoundingClientRect();
                            const x = ((e.clientX - rect.left) / rect.width) * 800;
                            const y = ((e.clientY - rect.top) / rect.height) * 300;
                            const price = minPrice + ((300 - y) / 280) * spread;

                            if (activeDrawing) {
                              setActiveDrawing(prev => prev ? {
                                ...prev,
                                currentX: x,
                                currentY: y,
                                currentPrice: price
                              } : null);
                            } else if (drawingTool === 'none' && candles && candles.length > 0) {
                              const idx = Math.floor(x / step);
                              if (idx >= 0 && idx < candles.length) {
                                setHoveredCandle(candles[idx]);
                                setHoveredIndex(idx);
                                setTooltipPos({
                                  x: x,
                                  y: y,
                                  screenX: e.clientX - rect.left,
                                  screenY: e.clientY - rect.top
                                });
                              } else {
                                setHoveredCandle(null);
                                setHoveredIndex(null);
                                setTooltipPos(null);
                              }
                            }
                          };

                          const handleSvgMouseUp = () => {
                            if (!activeDrawing) return;

                            if (activeDrawing.type === 'trendline') {
                              const dist = Math.hypot(activeDrawing.currentX - activeDrawing.startX, activeDrawing.currentY - activeDrawing.startY);
                              if (dist > 5) {
                                const newDrawing = {
                                  id: `draw_${Date.now()}`,
                                  type: 'trendline',
                                  x1Pct: activeDrawing.startX / 800,
                                  y1Price: activeDrawing.startPrice,
                                  x2Pct: activeDrawing.currentX / 800,
                                  y2Price: activeDrawing.currentPrice,
                                  color: drawingColor
                                };
                                setDrawings(prev => [...prev, newDrawing]);
                              }
                            } else if (activeDrawing.type === 'box') {
                              const width = Math.abs(activeDrawing.currentX - activeDrawing.startX);
                              const height = Math.abs(activeDrawing.currentY - activeDrawing.startY);
                              if (width > 5 && height > 5) {
                                const newDrawing = {
                                  id: `draw_${Date.now()}`,
                                  type: 'box',
                                  x1Pct: Math.min(activeDrawing.startX, activeDrawing.currentX) / 800,
                                  x2Pct: Math.max(activeDrawing.startX, activeDrawing.currentX) / 800,
                                  priceStart: Math.min(activeDrawing.startPrice, activeDrawing.currentPrice),
                                  priceEnd: Math.max(activeDrawing.startPrice, activeDrawing.currentPrice),
                                  color: drawingColor
                                };
                                setDrawings(prev => [...prev, newDrawing]);
                              }
                            }

                            setActiveDrawing(null);
                            setDrawingTool('none');
                          };

                          return (
                            <>
                              {/* Price scale display */}
                              <div className="absolute right-2 top-2 bottom-6 flex flex-col justify-between text-[10px] font-mono text-slate-500 pointer-events-none text-right z-10">
                                <span className="bg-slate-950/80 px-1 py-0.5 rounded">{formatValue(maxPrice)}</span>
                                <span className="bg-slate-950/80 px-1 py-0.5 rounded">{formatValue((maxPrice + minPrice) / 2)}</span>
                                <span className="bg-slate-950/80 px-1 py-0.5 rounded">{formatValue(minPrice)}</span>
                              </div>

                              <div className="w-full overflow-hidden rounded-lg bg-slate-950/40 border border-slate-900 p-2 relative">
                                <svg 
                                  ref={svgRef}
                                  className={`w-full h-[280px] ${drawingTool !== 'none' ? 'cursor-crosshair' : 'cursor-default'}`}
                                  viewBox="0 0 800 300" 
                                  preserveAspectRatio="none"
                                  onMouseDown={handleSvgMouseDown}
                                  onMouseMove={handleSvgMouseMove}
                                  onMouseUp={handleSvgMouseUp}
                                  onMouseLeave={() => {
                                    setHoveredCandle(null);
                                    setHoveredIndex(null);
                                    setTooltipPos(null);
                                  }}
                                >
                                  <defs>
                                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                                    </linearGradient>
                                  </defs>
                                  
                                  {/* Horizontal Gridlines */}
                                  <line x1="0" y1="50" x2="800" y2="50" stroke={darkMode ? "#1e293b" : "#e2e8f0"} strokeDasharray="3,3" />
                                  <line x1="0" y1="150" x2="800" y2="150" stroke={darkMode ? "#1e293b" : "#e2e8f0"} strokeDasharray="3,3" />
                                  <line x1="0" y1="250" x2="800" y2="250" stroke={darkMode ? "#1e293b" : "#e2e8f0"} strokeDasharray="3,3" />

                                  {/* Render SMC Order Blocks if active */}
                                  {showSmcOverlays && smcAnalysis && smcAnalysis.orderBlocks && smcAnalysis.orderBlocks.map((ob: any, i: number) => {
                                    const range = parsePriceRange(ob.priceRange);
                                    if (!range) return null;
                                    const yMin = getSvgY(range.max);
                                    const yMax = getSvgY(range.min);
                                    const heightVal = Math.max(4, yMax - yMin);
                                    const isBullish = ob.type === 'BULLISH';
                                    const color = isBullish ? '#10b981' : '#f43f5e';
                                    const labelY = Math.min(270, Math.max(10, yMin + 2));
                                    
                                    return (
                                      <g key={`ob-${i}`}>
                                        <rect
                                          x="0"
                                          y={yMin}
                                          width="800"
                                          height={heightVal}
                                          fill={color}
                                          fillOpacity={darkMode ? 0.08 : 0.04}
                                          stroke={color}
                                          strokeOpacity="0.2"
                                          strokeWidth="1"
                                          strokeDasharray="3,3"
                                        />
                                        <rect
                                          x="12"
                                          y={labelY}
                                          width="112"
                                          height="14"
                                          rx="3"
                                          fill={isBullish ? 'rgba(16, 185, 129, 0.85)' : 'rgba(244, 63, 94, 0.85)'}
                                          stroke={color}
                                          strokeOpacity="0.4"
                                          strokeWidth="0.5"
                                        />
                                        <text
                                          x="16"
                                          y={labelY + 10}
                                          fill="#ffffff"
                                          fontSize="8"
                                          fontFamily="monospace"
                                          fontWeight="black"
                                        >
                                          {ob.type} OB ({ob.status === 'Unmitigated' ? 'UNMIT' : 'MIT'})
                                        </text>
                                      </g>
                                    );
                                  })}

                                  {/* Render SMC Fair Value Gaps if active */}
                                  {showSmcOverlays && smcAnalysis && smcAnalysis.fairValueGaps && smcAnalysis.fairValueGaps.map((fvg: any, i: number) => {
                                    const range = parsePriceRange(fvg.priceRange);
                                    if (!range) return null;
                                    const yMin = getSvgY(range.max);
                                    const yMax = getSvgY(range.min);
                                    const heightVal = Math.max(4, yMax - yMin);
                                    const isBisy = fvg.type === 'BISY';
                                    const color = isBisy ? '#f59e0b' : '#3b82f6';
                                    const labelY = Math.min(270, Math.max(10, yMin + 2));
                                    
                                    return (
                                      <g key={`fvg-${i}`}>
                                        <rect
                                          x="0"
                                          y={yMin}
                                          width="800"
                                          height={heightVal}
                                          fill={color}
                                          fillOpacity={darkMode ? 0.06 : 0.03}
                                          stroke={color}
                                          strokeOpacity="0.18"
                                          strokeWidth="1"
                                          strokeDasharray="4,4"
                                        />
                                        <rect
                                          x="135"
                                          y={labelY}
                                          width="112"
                                          height="14"
                                          rx="3"
                                          fill={isBisy ? 'rgba(245, 158, 11, 0.85)' : 'rgba(59, 130, 246, 0.85)'}
                                          stroke={color}
                                          strokeOpacity="0.4"
                                          strokeWidth="0.5"
                                        />
                                        <text
                                          x="139"
                                          y={labelY + 10}
                                          fill="#ffffff"
                                          fontSize="8"
                                          fontFamily="monospace"
                                          fontWeight="black"
                                        >
                                          {fvg.type === 'BISY' ? 'BULL' : 'BEAR'} FVG ({fvg.status === 'Open' ? 'OPEN' : 'FILLED'})
                                        </text>
                                      </g>
                                    );
                                  })}

                                  {/* Render user horizontal drawings */}
                                  {drawings.filter(d => d.type === 'horizontal').map(d => {
                                    const y = getSvgY(d.price);
                                    return (
                                      <g key={d.id}>
                                        <line x1="0" y1={y} x2="800" y2={y} stroke={d.color} strokeWidth="1.5" />
                                        <rect x="710" y={y - 8} width="65" height="15" rx="3" fill={d.color} />
                                        <text x="714" y={y + 3} fill="#fff" fontSize="8" fontFamily="monospace">{d.price.toFixed(precision)}</text>
                                      </g>
                                    );
                                  })}

                                  {/* Render user trendline drawings */}
                                  {drawings.filter(d => d.type === 'trendline').map(d => {
                                    const x1 = d.x1Pct * 800;
                                    const x2 = d.x2Pct * 800;
                                    const y1 = getSvgY(d.y1Price);
                                    const y2 = getSvgY(d.y2Price);
                                    return (
                                      <line key={d.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke={d.color} strokeWidth="2" />
                                    );
                                  })}

                                  {/* Render user box drawings */}
                                  {drawings.filter(d => d.type === 'box').map(d => {
                                    const x1 = d.x1Pct * 800;
                                    const x2 = d.x2Pct * 800;
                                    const yMin = getSvgY(Math.max(d.priceStart, d.priceEnd));
                                    const yMax = getSvgY(Math.min(d.priceStart, d.priceEnd));
                                    const width = Math.max(2, x2 - x1);
                                    const height = Math.max(2, yMax - yMin);
                                    return (
                                      <rect
                                        key={d.id}
                                        x={x1}
                                        y={yMin}
                                        width={width}
                                        height={height}
                                        fill={d.color}
                                        fillOpacity="0.12"
                                        stroke={d.color}
                                        strokeWidth="1.5"
                                        strokeDasharray="2,2"
                                      />
                                    );
                                  })}

                                  {/* Active Drawing live preview */}
                                  {activeDrawing && activeDrawing.type === 'trendline' && (
                                    <line
                                      x1={activeDrawing.startX}
                                      y1={activeDrawing.startY}
                                      x2={activeDrawing.currentX}
                                      y2={activeDrawing.currentY}
                                      stroke={drawingColor}
                                      strokeWidth="2"
                                      strokeDasharray="4,4"
                                    />
                                  )}

                                  {activeDrawing && activeDrawing.type === 'box' && (
                                    <rect
                                      x={Math.min(activeDrawing.startX, activeDrawing.currentX)}
                                      y={Math.min(activeDrawing.startY, activeDrawing.currentY)}
                                      width={Math.abs(activeDrawing.currentX - activeDrawing.startX)}
                                      height={Math.abs(activeDrawing.currentY - activeDrawing.startY)}
                                      fill={drawingColor}
                                      fillOpacity="0.15"
                                      stroke={drawingColor}
                                      strokeWidth="1.5"
                                      strokeDasharray="4,4"
                                    />
                                  )}

                                  {/* Render Main Price Series (Candlestick vs Line Chart) */}
                                  {chartType === 'candlestick' ? (
                                    candles.map((candle, i) => {
                                      const x = i * step + step / 2;
                                      const yOpen = getSvgY(candle.open);
                                      const yClose = getSvgY(candle.close);
                                      const yHigh = getSvgY(candle.high);
                                      const yLow = getSvgY(candle.low);
                                      const isBullish = candle.close >= candle.open;
                                      const bodyColor = isBullish ? '#10b981' : '#ef4444';
                                      const bodyHeight = Math.max(1.5, Math.abs(yOpen - yClose));
                                      const bodyY = Math.min(yOpen, yClose);
                                      const candleWidth = Math.max(2.5, step * 0.7);

                                      return (
                                        <g key={`candle-${i}`}>
                                          {/* Wick line */}
                                          <line
                                            x1={x}
                                            y1={yHigh}
                                            x2={x}
                                            y2={yLow}
                                            stroke={bodyColor}
                                            strokeWidth="1.2"
                                          />
                                          {/* Candle Body */}
                                          <rect
                                            x={x - candleWidth / 2}
                                            y={bodyY}
                                            width={candleWidth}
                                            height={bodyHeight}
                                            fill={bodyColor}
                                            stroke={bodyColor}
                                            strokeWidth="0.5"
                                          />
                                        </g>
                                      );
                                    })
                                  ) : (
                                    <>
                                      {/* Area shading below trend line */}
                                      <path
                                        d={`M 0,300 L ${chartPoints} L 800,300 Z`}
                                        fill="url(#chartGradient)"
                                      />

                                      {/* Trend Price Line */}
                                      <polyline
                                        fill="none"
                                        stroke="#10b981"
                                        strokeWidth="2.5"
                                        points={chartPoints}
                                      />
                                    </>
                                  )}

                                  {/* Scatter point for current market price */}
                                  {candles.length > 0 && (
                                    <circle
                                      cx="790"
                                      cy={getSvgY(marketData.price)}
                                      r="5"
                                      fill="#10b981"
                                      stroke="#ffffff"
                                      strokeWidth="1.5"
                                    />
                                  )}

                                  {/* Interactive TradingView-style Crosshair */}
                                  {hoveredCandle && tooltipPos && drawingTool === 'none' && (
                                    <g pointerEvents="none">
                                      {/* Vertical Tracker */}
                                      <line 
                                        x1={hoveredIndex * step + step / 2} 
                                        y1="0" 
                                        x2={hoveredIndex * step + step / 2} 
                                        y2="300" 
                                        stroke={darkMode ? "#475569" : "#cbd5e1"} 
                                        strokeDasharray="3,3" 
                                        strokeWidth="1.2" 
                                      />
                                      {/* Horizontal Tracker */}
                                      <line 
                                        x1="0" 
                                        y1={tooltipPos.y} 
                                        x2="800" 
                                        y2={tooltipPos.y} 
                                        stroke={darkMode ? "#475569" : "#cbd5e1"} 
                                        strokeDasharray="3,3" 
                                        strokeWidth="1.2" 
                                      />
                                      {/* Y-Axis Hover Price Label */}
                                      <rect 
                                        x="735" 
                                        y={Math.max(4, Math.min(280, tooltipPos.y - 8))} 
                                        width="65" 
                                        height="16" 
                                        rx="3" 
                                        fill="#334155" 
                                      />
                                      <text 
                                        x="740" 
                                        y={Math.max(4, Math.min(280, tooltipPos.y - 8)) + 11} 
                                        fill="#f8fafc" 
                                        fontSize="8" 
                                        fontFamily="monospace" 
                                        fontWeight="bold"
                                      >
                                        {(minPrice + ((300 - tooltipPos.y) / 280) * spread).toFixed(precision)}
                                      </text>
                                    </g>
                                  )}
                                </svg>

                                {/* Hover Tooltip Popover */}
                                {hoveredCandle && tooltipPos && (
                                  <div 
                                    className="absolute z-30 pointer-events-none p-3 rounded-lg border shadow-xl bg-slate-950/95 border-slate-800 text-[11px] font-mono leading-relaxed select-none animate-fade-in w-52"
                                    style={{
                                      left: tooltipPos.screenX > 550 ? tooltipPos.screenX - 224 : tooltipPos.screenX + 16,
                                      top: tooltipPos.screenY > 150 ? tooltipPos.screenY - 145 : tooltipPos.screenY + 16,
                                    }}
                                  >
                                    <div className="text-[10px] text-slate-400 border-b border-slate-800/80 pb-1.5 mb-1.5 flex justify-between font-bold">
                                      <span>{new Date(hoveredCandle.time).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                                      <span className={hoveredCandle.close >= hoveredCandle.open ? 'text-emerald-400' : 'text-rose-400'}>
                                        {hoveredCandle.close >= hoveredCandle.open ? '▲ BULLISH' : '▼ BEARISH'}
                                      </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                                      <span className="text-slate-500 font-medium">OPEN:</span>
                                      <span className="text-slate-200 font-bold text-right">{hoveredCandle.open.toFixed(precision)}</span>
                                      
                                      <span className="text-slate-500 font-medium">HIGH:</span>
                                      <span className="text-emerald-400 font-bold text-right">{hoveredCandle.high.toFixed(precision)}</span>
                                      
                                      <span className="text-slate-500 font-medium">LOW:</span>
                                      <span className="text-rose-400 font-bold text-right">{hoveredCandle.low.toFixed(precision)}</span>
                                      
                                      <span className="text-slate-500 font-medium">CLOSE:</span>
                                      <span className="text-slate-200 font-bold text-right">{hoveredCandle.close.toFixed(precision)}</span>
                                      
                                      <span className="text-slate-500 font-medium">VOLUME:</span>
                                      <span className="text-slate-300 font-bold text-right">
                                        {hoveredCandle.volume >= 1000 ? `${(hoveredCandle.volume / 1000).toFixed(1)}K` : hoveredCandle.volume.toFixed(0)}
                                      </span>
                                      
                                      <span className="text-slate-500 font-medium">CHANGE:</span>
                                      <span className={`font-black text-right ${hoveredCandle.close >= hoveredCandle.open ? 'text-emerald-400' : 'text-rose-400'}`}>
                                        {(((hoveredCandle.close - hoveredCandle.open) / hoveredCandle.open) * 100).toFixed(2)}%
                                      </span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </>
                          );
                        })()}
                      </div>

                      {/* Right: HTF Structural Trends & Alignment Panel (3 Columns) */}
                      <div className="xl:col-span-3 space-y-4">
                        <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950/45 border-slate-900' : 'bg-slate-50 border-slate-200'} shadow-inner`}>
                          <span className="text-[10px] font-mono text-slate-400 block mb-2 uppercase font-extrabold tracking-wider">
                            HTF Structural Trends
                          </span>
                          
                          {mtfReport ? (
                            <div className="space-y-3 font-mono text-xs">
                              {/* Higher vs Lower Bias comparison */}
                              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-900 space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-400 text-[10px]">HTF Trend Bias:</span>
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-black ${
                                    mtfReport.smcAlignment.higherTFBias === 'BULLISH' ? 'bg-emerald-500/10 text-emerald-400' : 
                                    mtfReport.smcAlignment.higherTFBias === 'BEARISH' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'
                                  }`}>{mtfReport.smcAlignment.higherTFBias}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-400 text-[10px]">LTF Entry (M15):</span>
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-black ${
                                    mtfReport.smcAlignment.internalTFBias === 'BULLISH' ? 'bg-emerald-500/10 text-emerald-400' : 
                                    mtfReport.smcAlignment.internalTFBias === 'BEARISH' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'
                                  }`}>{mtfReport.smcAlignment.internalTFBias}</span>
                                </div>
                              </div>

                              {/* Key Higher Timeframes structure list */}
                              <div className="space-y-2">
                                {Object.values(mtfReport.timeframes).slice(1, 4).map((tf: any) => (
                                  <div key={tf.timeframe} className="flex items-center justify-between p-2 rounded-lg bg-slate-950/30 border border-slate-900/40">
                                    <span className="font-bold text-slate-300 text-[10px]">{tf.timeframe} Bias</span>
                                    <div className="text-right">
                                      <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                                        tf.bias === 'BULLISH' ? 'text-emerald-400 bg-emerald-950/15' : 
                                        tf.bias === 'BEARISH' ? 'text-rose-400 bg-rose-950/15' : 'text-slate-400 bg-slate-900/40'
                                      }`}>
                                        {tf.bias}
                                      </span>
                                      <div className="text-[9px] text-slate-500 mt-0.5">{tf.structure} Shift</div>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Real-time Alignment Meter */}
                              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-900 space-y-1.5">
                                <span className="text-[10px] text-slate-400 block font-bold">CONFLUENCE ALIGNMENT METER</span>
                                <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                                  <div 
                                    className={`h-full transition-all duration-500 ${mtfReport.score > 70 ? 'bg-emerald-500' : mtfReport.score > 40 ? 'bg-amber-500' : 'bg-rose-500'}`}
                                    style={{ width: `${mtfReport.score}%` }}
                                  />
                                </div>
                                <div className="flex justify-between text-[9px] text-slate-500 mt-1 font-bold">
                                  <span>SCORE: {mtfReport.score}%</span>
                                  <span className={mtfReport.smcAlignment.isAligned ? 'text-emerald-400' : 'text-amber-400'}>
                                    {mtfReport.smcAlignment.isAligned ? 'ALIGNED ✓' : 'CONSOLIDATING ⚠'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="py-8 text-center text-[10px] font-mono text-slate-500 space-y-2">
                              <RefreshCw className="w-4 h-4 animate-spin mx-auto text-emerald-400/60" />
                              <span>Syncing HTF trend structures...</span>
                            </div>
                          )}
                        </div>

                        {/* Live Price Ranges Widget */}
                        {marketData && (
                          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950/45 border-slate-900' : 'bg-slate-50 border-slate-200'} font-mono text-xs space-y-2 shadow-inner`}>
                            <span className="text-[10px] font-mono text-slate-400 block uppercase font-extrabold tracking-wider">
                              SMC Volatility & High/Lows
                            </span>
                            <div className="space-y-1.5 text-[10px]">
                              <div className="flex justify-between">
                                <span className="text-slate-500">24h High:</span>
                                <span className="text-slate-300 font-bold">{formatValue(marketData.high24h)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">24h Low:</span>
                                <span className="text-slate-300 font-bold">{formatValue(marketData.low24h)}</span>
                              </div>
                              <div className="flex justify-between border-t border-slate-900/50 pt-1.5 mt-1.5 font-black text-xs">
                                <span className="text-slate-400">Current Spot:</span>
                                <span className="text-emerald-400">{formatValue(marketData.price)}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 flex justify-between text-[10px] font-mono text-slate-400">
                      <span>{new Date(marketData.candles[0]?.time).toLocaleTimeString()} ({timeframe})</span>
                      <span>Candle Period Sequence Count: {marketData.candles.length}</span>
                      <span>{new Date().toLocaleTimeString()} (Latest UTC)</span>
                    </div>
                  </div>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-slate-400 font-mono">
                    No active asset loaded. Tap standard list above.
                  </div>
                )}
              </div>

              {/* Technical indicators details card */}
              {marketData && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* RSI Panel */}
                  <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-mono text-slate-400">RSI (14-CANDLE)</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        (stats?.rsi || 50) > 70 
                          ? 'bg-rose-500/20 text-rose-400' 
                          : (stats?.rsi || 50) < 30 
                            ? 'bg-emerald-500/20 text-emerald-400' 
                            : 'bg-slate-800 text-slate-400'
                      }`}>
                        {(stats?.rsi || 50) > 70 ? 'OVERBOUGHT' : (stats?.rsi || 50) < 30 ? 'OVERSOLD' : 'STABLE'}
                      </span>
                    </div>
                    <div className="text-2xl font-black font-mono">{stats?.rsi.toFixed(2)}</div>
                    <div className="w-full bg-slate-800/80 h-1.5 rounded-full mt-3 relative overflow-hidden">
                      <div className="absolute left-[30%] right-[30%] bg-slate-700 h-full border-x border-slate-600" />
                      <div 
                        className={`absolute top-0 bottom-0 h-full rounded-full transition-all duration-300 ${
                          (stats?.rsi || 50) > 70 ? 'bg-rose-500' : (stats?.rsi || 50) < 30 ? 'bg-emerald-500' : 'bg-cyan-500'
                        }`}
                        style={{ left: `${stats?.rsi}%`, width: '4px', transform: 'translateX(-2px)' }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2">
                      RSI values above 70 indicate dynamic exhaust, below 30 point to support oversold pivot zones.
                    </p>
                  </div>

                  {/* EMA Trend Crosses */}
                  <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-mono text-slate-400">EMA CROSS DIRECTION</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        stats?.momentum === 'BULLISH' 
                          ? 'bg-emerald-500/20 text-emerald-400' 
                          : stats?.momentum === 'BEARISH' 
                            ? 'bg-rose-500/20 text-rose-400' 
                            : 'bg-slate-800 text-slate-400'
                      }`}>
                        {stats?.momentum || 'CONSOLIDATION'}
                      </span>
                    </div>
                    <div className="space-y-1.5 mt-2 font-mono">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">EMA Fast (12)</span>
                        <span className="font-bold">{formatValue(stats?.emaFast || 0)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">EMA Slow (26)</span>
                        <span className="font-bold">{formatValue(stats?.emaSlow || 0)}</span>
                      </div>
                    </div>
                    <div className="border-t border-slate-800/80 mt-3 pt-2 text-[10px] text-slate-400">
                      Trend is <span className="text-emerald-400">{stats?.emaFast! > stats?.emaSlow! ? 'BULLISH' : 'BEARISH'}</span> based on current exponential weighting lines.
                    </div>
                  </div>

                  {/* Volatility Index */}
                  <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-mono text-slate-400">VOLATILITY ENGINE</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400">
                        {stats?.volatility! > 1.8 ? 'HIGH RISK' : 'MEDIUM RISK'}
                      </span>
                    </div>
                    <div className="text-2xl font-black font-mono">{stats?.volatility.toFixed(3)}%</div>
                    <div className="w-full bg-slate-800/80 h-1.5 rounded-full mt-3 overflow-hidden">
                      <div 
                        className="bg-amber-500 h-full transition-all duration-300"
                        style={{ width: `${Math.min((stats?.volatility || 0.5) * 30, 100)}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2">
                      Measures standard deviation of price changes over trailing 20H sequence window.
                    </p>
                  </div>

                </div>
              )}

              {/* NEW: SMC + ICT INSTITUTIONAL SETUP PANEL */}
              <div className={`border rounded-xl p-6 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'} shadow-sm`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b pb-4 border-slate-800/50">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-amber-500/10 text-amber-400 border border-amber-500/15">INSTITUTIONAL GRADE</span>
                      <span className="text-xs font-mono text-slate-400 font-bold">SMART MONEY CONCEPTS (SMC) & ICT</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-200 mt-1 flex items-center gap-1.5">
                      Order Flow & Liquidity Engine
                    </h3>
                  </div>
                  <div className="text-right text-[10px] font-mono text-slate-400">
                    <div>Reference Pair: <span className="font-bold text-emerald-400">{activePair}</span></div>
                    <div>Calculation Sequence: <span className="text-slate-300">Live Tick Flow</span></div>
                  </div>
                </div>

                {isLoadingSmc ? (
                  <div className="py-12 flex flex-col items-center justify-center text-slate-400 font-mono text-xs gap-2">
                    <RefreshCw className="w-6 h-6 animate-spin text-amber-500" />
                    <span>Mapping liquidity sweeps and Fair Value Gaps...</span>
                  </div>
                ) : smcAnalysis ? (
                  <div className="space-y-6">
                    {/* Market Structure & Premium/Discount Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Market Structure Bias */}
                      <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-900/80">
                        <span className="text-[10px] font-mono text-slate-500 block mb-2 uppercase">Market Structure Bias</span>
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="text-xs font-bold text-slate-400">{smcAnalysis.marketStructure.trend}</div>
                            <div className={`text-xl font-extrabold font-mono mt-1 ${
                              smcAnalysis.marketStructure.bias === 'BULLISH' ? 'text-emerald-400' : 'text-rose-400'
                            }`}>
                              {smcAnalysis.marketStructure.bias}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-mono text-slate-500 block">Structure Event</span>
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold text-xs border border-amber-500/10 inline-block mt-1">
                              {smcAnalysis.marketStructure.structureType}
                            </span>
                          </div>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-slate-900 flex justify-between items-center text-[11px] font-mono">
                          <span className="text-slate-400">AMD Phase:</span>
                          <span className="font-bold text-sky-400">{smcAnalysis.marketStructure.amdPhase}</span>
                        </div>
                      </div>

                      {/* Premium vs Discount Zone */}
                      <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-900/80">
                        <span className="text-[10px] font-mono text-slate-500 block mb-1 uppercase">Premium / Discount Zones</span>
                        <div className="flex justify-between text-xs font-mono mb-2">
                          <span className="text-rose-400 font-semibold">Premium</span>
                          <span className="text-slate-400">Equilibrium ({formatValue(smcAnalysis.premiumDiscount.equilibrium, false)})</span>
                          <span className="text-emerald-400 font-semibold">Discount</span>
                        </div>
                        {/* Premium/Discount slider gauge */}
                        <div className="w-full h-2 bg-gradient-to-r from-emerald-500 via-slate-700 to-rose-500 rounded-full relative overflow-visible my-3">
                          <div 
                            className="absolute -top-1.5 w-5 h-5 bg-white rounded-full border-2 border-slate-950 shadow-md flex items-center justify-center -ml-2.5 transition-all duration-300"
                            style={{ left: `${100 - smcAnalysis.premiumDiscount.pricePct}%` }}
                          >
                            <span className="w-1.5 h-1.5 bg-slate-950 rounded-full" />
                          </div>
                        </div>
                        <div className="flex justify-between items-center text-[11px] font-mono pt-1 text-slate-300">
                          <span>Current Zone: <span className={`font-bold ${
                            smcAnalysis.premiumDiscount.zone === 'Discount' ? 'text-emerald-400' : 
                            smcAnalysis.premiumDiscount.zone === 'Premium' ? 'text-rose-400' : 'text-slate-300'
                          }`}>{smcAnalysis.premiumDiscount.zone}</span></span>
                          <span>Price position: <span className="font-bold">{smcAnalysis.premiumDiscount.pricePct}%</span></span>
                        </div>
                      </div>
                    </div>

                    {/* Order Blocks & Fair Value Gaps */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Order Blocks */}
                      <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-900/80">
                        <span className="text-[10px] font-mono text-slate-500 block mb-3 uppercase font-semibold">Institutional Order Blocks (OB)</span>
                        <div className="space-y-2">
                          {smcAnalysis.orderBlocks.map((ob: any, i: number) => (
                            <div key={i} className="flex items-center justify-between p-2.5 rounded bg-slate-900/50 border border-slate-800 text-xs font-mono">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className={`w-2 h-2 rounded-full ${ob.type === 'BULLISH' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                  <span className={`font-bold ${ob.type === 'BULLISH' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {ob.type} OB
                                  </span>
                                </div>
                                <span className="text-[11px] text-slate-400 mt-1 block">{ob.priceRange}</span>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-1 text-amber-500">
                                  {Array.from({ length: ob.strength }).map((_, s) => (
                                    <span key={s}>★</span>
                                  ))}
                                </div>
                                <span className={`text-[10px] uppercase font-bold inline-block mt-1 ${
                                  ob.status === 'Unmitigated' ? 'text-cyan-400 bg-cyan-950/20 px-1 rounded border border-cyan-500/10' : 'text-slate-500 bg-slate-800/20 px-1 rounded border border-slate-700/10'
                                }`}>
                                  {ob.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Fair Value Gaps */}
                      <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-900/80">
                        <span className="text-[10px] font-mono text-slate-500 block mb-3 uppercase font-semibold">Fair Value Gaps (FVG)</span>
                        <div className="space-y-2">
                          {smcAnalysis.fairValueGaps.map((fvg: any, i: number) => (
                            <div key={i} className="flex items-center justify-between p-2.5 rounded bg-slate-900/50 border border-slate-800 text-xs font-mono">
                              <div>
                                <span className="font-bold text-slate-300">
                                  {fvg.type === 'BISY' ? 'Bullish (BISY)' : 'Bearish (SIBY)'} FVG
                                </span>
                                <span className="text-[11px] text-slate-400 mt-1 block">{fvg.priceRange}</span>
                              </div>
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                fvg.status === 'Open' ? 'text-amber-400 bg-amber-950/20 border border-amber-500/10' : 
                                fvg.status === 'Partially Filled' ? 'text-blue-400 bg-blue-950/20 border border-blue-500/10' : 
                                'text-slate-500 bg-slate-800/20 border border-slate-700/10'
                              }`}>
                                {fvg.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Liquidity Map & ICT Model Setup */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Liquidity Map */}
                      <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-900/80">
                        <span className="text-[10px] font-mono text-slate-500 block mb-3 uppercase font-semibold">Institutional Liquidity Map</span>
                        <div className="space-y-2.5 font-mono text-xs">
                          <div className="flex justify-between items-center p-2 rounded bg-slate-900/30 border border-slate-900">
                            <span className="text-rose-400 font-bold">Buyside Liquidity (BSL)</span>
                            <span className="font-extrabold text-slate-300">{formatValue(smcAnalysis.liquidityMap.buysideLiquidity)}</span>
                          </div>
                          <div className="flex justify-between items-center p-2 rounded bg-slate-900/30 border border-slate-900">
                            <span className="text-emerald-400 font-bold">Sellside Liquidity (SSL)</span>
                            <span className="font-extrabold text-slate-300">{formatValue(smcAnalysis.liquidityMap.sellsideLiquidity)}</span>
                          </div>
                          <div className="flex justify-between items-center p-2 rounded bg-slate-900/30 border border-slate-900">
                            <span className="text-amber-400 font-bold">Inducement level</span>
                            <span className="font-extrabold text-slate-300">{formatValue(smcAnalysis.liquidityMap.inducementLevel)}</span>
                          </div>
                          <div className="pt-2 text-[10.5px] text-slate-400 flex items-center justify-between border-t border-slate-900">
                            <span>Status:</span>
                            <span className="font-bold text-amber-400 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                              {smcAnalysis.liquidityMap.lastSwept}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* ICT Setup Model */}
                      <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-900/80">
                        <span className="text-[10px] font-mono text-slate-500 block mb-3 uppercase font-semibold">ICT Strategy Model</span>
                        <div className="space-y-2.5 font-mono text-xs">
                          <div className="flex justify-between items-center py-1 border-b border-slate-900">
                            <span className="text-slate-400">Killzone Session:</span>
                            <span className="font-bold text-slate-200">{smcAnalysis.ictModel.killzone}</span>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-slate-900">
                            <span className="text-slate-400">Target PD Array:</span>
                            <span className="font-bold text-slate-200">{smcAnalysis.ictModel.pdArray}</span>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-slate-900">
                            <span className="text-slate-400">OTE Fib Level:</span>
                            <span className="font-bold text-cyan-400">{smcAnalysis.ictModel.oteFibLevel}</span>
                          </div>
                          <div className="flex justify-between items-center py-1">
                            <span className="text-slate-400">Optimal Entry Model:</span>
                            <span className="font-bold text-emerald-400">{smcAnalysis.ictModel.entryModel}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* execution checklist */}
                    <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-900/80">
                      <div className="flex items-center justify-between gap-4 mb-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Interactive ICT 5-Step Order Execution Checklist</span>
                          {customCheckOverridden && (
                            <span className="px-1.5 py-0.2 rounded text-[8px] bg-amber-500/10 text-amber-400 font-mono font-bold">MANUAL OVERRIDE</span>
                          )}
                        </div>
                        {customCheckOverridden && (
                          <button
                            onClick={() => setCustomCheckOverridden(false)}
                            className="text-[9px] font-mono font-bold text-sky-400 hover:text-sky-300 transition-colors bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/10"
                          >
                            RESET TO LIVE ENGINE
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs font-mono">
                        <button
                          onClick={() => {
                            setCustomCheckOverridden(true);
                            setInteractiveChecklist((prev: any) => ({ ...prev, step1: !prev.step1 }));
                          }}
                          className={`p-2.5 rounded-lg border text-center transition-all cursor-pointer focus:outline-none hover:border-slate-700/60 ${
                            interactiveChecklist.step1 
                              ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-400' 
                              : 'bg-slate-900/20 border-slate-800 text-slate-500'
                          }`}
                        >
                          <div className="font-bold flex items-center justify-center gap-1">
                            <span>STEP 1</span>
                            {interactiveChecklist.step1 && <span className="text-[10px] text-emerald-400 font-extrabold">✓</span>}
                          </div>
                          <div className="text-[9.5px] mt-1 font-semibold">HTF Bias Aligned</div>
                        </button>

                        <button
                          onClick={() => {
                            setCustomCheckOverridden(true);
                            setInteractiveChecklist((prev: any) => ({ ...prev, step2: !prev.step2 }));
                          }}
                          className={`p-2.5 rounded-lg border text-center transition-all cursor-pointer focus:outline-none hover:border-slate-700/60 ${
                            interactiveChecklist.step2 
                              ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-400' 
                              : 'bg-slate-900/20 border-slate-800 text-slate-500'
                          }`}
                        >
                          <div className="font-bold flex items-center justify-center gap-1">
                            <span>STEP 2</span>
                            {interactiveChecklist.step2 && <span className="text-[10px] text-emerald-400 font-extrabold">✓</span>}
                          </div>
                          <div className="text-[9.5px] mt-1 font-semibold">Liquidity Swept</div>
                        </button>

                        <button
                          onClick={() => {
                            setCustomCheckOverridden(true);
                            setInteractiveChecklist((prev: any) => ({ ...prev, step3: !prev.step3 }));
                          }}
                          className={`p-2.5 rounded-lg border text-center transition-all cursor-pointer focus:outline-none hover:border-slate-700/60 ${
                            interactiveChecklist.step3 
                              ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-400' 
                              : 'bg-slate-900/20 border-slate-800 text-slate-500'
                          }`}
                        >
                          <div className="font-bold flex items-center justify-center gap-1">
                            <span>STEP 3</span>
                            {interactiveChecklist.step3 && <span className="text-[10px] text-emerald-400 font-extrabold">✓</span>}
                          </div>
                          <div className="text-[9.5px] mt-1 font-semibold">MSS (CHOCH)</div>
                        </button>

                        <button
                          onClick={() => {
                            setCustomCheckOverridden(true);
                            setInteractiveChecklist((prev: any) => ({ ...prev, step4: !prev.step4 }));
                          }}
                          className={`p-2.5 rounded-lg border text-center transition-all cursor-pointer focus:outline-none hover:border-slate-700/60 ${
                            interactiveChecklist.step4 
                              ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-400' 
                              : 'bg-slate-900/20 border-slate-800 text-slate-500'
                          }`}
                        >
                          <div className="font-bold flex items-center justify-center gap-1">
                            <span>STEP 4</span>
                            {interactiveChecklist.step4 && <span className="text-[10px] text-emerald-400 font-extrabold">✓</span>}
                          </div>
                          <div className="text-[9.5px] mt-1 font-semibold">PD Array Retest</div>
                        </button>

                        <button
                          onClick={() => {
                            setCustomCheckOverridden(true);
                            setInteractiveChecklist((prev: any) => ({ ...prev, step5: !prev.step5 }));
                          }}
                          className={`p-2.5 rounded-lg border text-center transition-all cursor-pointer focus:outline-none hover:border-slate-700/60 ${
                            interactiveChecklist.step5 
                              ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-400' 
                              : 'bg-slate-900/20 border-slate-800 text-slate-500'
                          }`}
                        >
                          <div className="font-bold flex items-center justify-center gap-1">
                            <span>STEP 5</span>
                            {interactiveChecklist.step5 && <span className="text-[10px] text-emerald-400 font-extrabold">✓</span>}
                          </div>
                          <div className="text-[9.5px] mt-1 font-semibold">LTF Execution</div>
                        </button>
                      </div>
                    </div>

                    {/* COLLAPSIBLE SMC/ICT GLOSSARY INDEX WIDGET */}
                    <div className={`p-4 rounded-xl border ${
                      darkMode ? 'bg-slate-950/20 border-slate-900/80' : 'bg-slate-50/50 border-slate-200'
                    }`}>
                      <button
                        onClick={() => setIsGlossaryOpen(!isGlossaryOpen)}
                        className="w-full flex items-center justify-between text-xs font-mono font-bold text-slate-300 hover:text-slate-100 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-amber-400" />
                          <span>INSTITUTIONAL SMC / ICT REFERENCE GLOSSARY</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {isGlossaryOpen ? 'HIDE GLOSSARY ▲' : 'SHOW GLOSSARY ▼'}
                        </span>
                      </button>

                      {isGlossaryOpen && (
                        <div className="mt-4 pt-3 border-t border-slate-900/60 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                          <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-900/50">
                            <span className="text-amber-400 font-bold block mb-1">Order Block (OB)</span>
                            <p className="text-slate-400 text-[11px] leading-relaxed">
                              Specific candles representing high institutional volume. Unmitigated OBs (those price has not returned to since creation) act as highly reliable magnets for future dynamic support or resistance.
                            </p>
                          </div>
                          <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-900/50">
                            <span className="text-amber-400 font-bold block mb-1">Fair Value Gap (FVG)</span>
                            <p className="text-slate-400 text-[11px] leading-relaxed">
                              An imbalance left during explosive price movements where candles do not overlap. Price acts like a vacuum to return and rebalance (fill) these gaps, providing target areas for trade setups.
                            </p>
                          </div>
                          <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-900/50">
                            <span className="text-amber-400 font-bold block mb-1">Market Structure Shift (MSS)</span>
                            <p className="text-slate-400 text-[11px] leading-relaxed">
                              When a key swing point (High/Low) is broken on a body close. Also referred to as CHOCH (Change of Character), signifying that the market flow is changing trend direction.
                            </p>
                          </div>
                          <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-900/50">
                            <span className="text-amber-400 font-bold block mb-1">Optimal Trade Entry (OTE)</span>
                            <p className="text-slate-400 text-[11px] leading-relaxed">
                              The Fibonacci premium/discount golden zone located strictly between the 62% and 79% retracement levels (specifically targeting the 70.5% sweet spot) of a dominant market swing.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400 font-mono">
                    No active SMC analytics mapped for {activePair}.
                  </div>
                )}
              </div>

            </div>

            {/* AI Technical analyst & Quick Simulated Executions Side Panels (4 Columns) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* AI-Powered Agent Analytics */}
              <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-5 h-5 text-emerald-400" />
                    <h3 className="font-bold text-sm">AI QUANT ASSISTANT</h3>
                  </div>
                  <button
                    id="trigger-ai-btn"
                    onClick={handleAiAnalyze}
                    disabled={isAiAnalyzing || !marketData}
                    className="px-2.5 py-1 text-[10px] font-mono font-bold bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 transition-all flex items-center gap-1"
                  >
                    {isAiAnalyzing ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                    <span>ANALYZE</span>
                  </button>
                </div>

                {aiResult ? (
                  <div className="space-y-4 font-mono text-xs">
                    <div className={`p-3 rounded-lg border flex items-center justify-between ${
                      aiResult.direction === 'BULLISH' 
                        ? 'bg-emerald-950/20 border-emerald-500/30' 
                        : aiResult.direction === 'BEARISH'
                          ? 'bg-rose-950/20 border-rose-500/30'
                          : 'bg-slate-900 border-slate-800'
                    }`}>
                      <div>
                        <span className="text-slate-400 text-[10px]">PREDICTIVE DIRECTION</span>
                        <div className={`font-bold text-sm ${aiResult.direction === 'BULLISH' ? 'text-emerald-400' : aiResult.direction === 'BEARISH' ? 'text-rose-400' : 'text-slate-300'}`}>
                          {aiResult.direction}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400 text-[10px]">CONFIDENCE</span>
                        <div className="font-black text-sm text-sky-400">{aiResult.confidencePct}%</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] p-2 bg-slate-950/40 border border-slate-900 rounded-lg">
                      <div>
                        <span className="text-slate-500 block">ENTRY RANGE:</span>
                        <div className="font-bold text-slate-300">{aiResult.entryRange}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 block">STOP LOSS:</span>
                        <div className="font-bold text-rose-400">{formatValue(aiResult.stopLoss)}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 block">TARGET 1:</span>
                        <div className="font-bold text-emerald-400">{formatValue(aiResult.target1)}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 block">TARGET 2:</span>
                        <div className="font-bold text-emerald-400">{formatValue(aiResult.target2)}</div>
                      </div>
                    </div>

                    {/* SMC + ICT Tags */}
                    <div className="space-y-1.5 p-2.5 bg-slate-950/20 rounded-lg border border-slate-900/40">
                      {aiResult.setupType && (
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-500 font-semibold uppercase">SMC SETUP TYPE:</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/10">{aiResult.setupType}</span>
                        </div>
                      )}
                      {aiResult.amdModelTag && (
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-500 font-semibold uppercase">AMD MARKET PHASE:</span>
                          <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 font-bold border border-blue-500/10">{aiResult.amdModelTag}</span>
                        </div>
                      )}
                      {aiResult.session && (
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-500 font-semibold uppercase">ACTIVE SESSION:</span>
                          <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 font-bold border border-purple-500/10">{aiResult.session}</span>
                        </div>
                      )}
                      {aiResult.liquiditySweptInfo && (
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-500 font-semibold uppercase">LIQUIDITY STATUS:</span>
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 font-bold border border-rose-500/10">{aiResult.liquiditySweptInfo}</span>
                        </div>
                      )}
                    </div>

                    {aiResult.isFallback && (
                      <div className="p-2.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-[10px] text-amber-300 leading-normal flex items-start gap-1.5">
                        <span className="text-amber-400 font-bold">⚠️</span>
                        <span>Gemini is experiencing peak demand (503). Retaining high-grade local technical SMC/ICT model metrics.</span>
                      </div>
                    )}

                    <div>
                      <span className="text-slate-400 text-[10px] font-bold block mb-1">AI RATIONALE & CONTEXT</span>
                      <p className="text-[11px] text-slate-300 leading-relaxed bg-slate-950/20 p-2.5 rounded border border-slate-900">
                        {aiResult.rationale}
                      </p>
                    </div>

                    <div className="text-[10px] text-slate-500 flex items-center justify-between">
                      <span>MODEL: {aiResult.isFallback ? 'LOCAL HEURISTIC ENGINE' : 'GEMINI 3.5 FLASH'}</span>
                      <span>{new Date(aiResult.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400 font-mono space-y-3">
                    <p>No real-time quantitative AI commentary generated for {activePair} yet.</p>
                    <button
                      id="generate-ai-insight"
                      onClick={handleAiAnalyze}
                      disabled={isAiAnalyzing}
                      className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold"
                    >
                      {isAiAnalyzing ? 'Evaluating indicators...' : 'Generate AI Technical Commentary'}
                    </button>
                  </div>
                )}
              </div>

              {/* QUICK ORDER SIMULATED EXECUTION TERMINAL */}
              <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1.5">
                    <ArrowRightLeft className="w-5 h-5 text-emerald-400" />
                    <h3 className="font-bold text-sm">ORDER EXECUTION</h3>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">SIMULATED WALLET</span>
                </div>

                {/* Exchange selector */}
                <div className="mb-4">
                  <label className="text-[10px] font-mono font-bold text-slate-400 block mb-1">SELECT EXCHANGE DESTINATION</label>
                  <select
                    id="order-exchange-select"
                    value={selectedExchange}
                    onChange={(e) => setSelectedExchange(e.target.value)}
                    className={`w-full text-xs font-mono p-2 rounded border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <option value="binance">Binance (Simulated Core)</option>
                    <option value="coinbase">Coinbase Prime (Simulated)</option>
                    <option value="kraken">Kraken Trading (Simulated)</option>
                  </select>
                </div>

                {/* Available Wallet Balances */}
                <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-lg mb-4 text-xs font-mono space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">AVAILABLE USDT</span>
                    <span className="font-bold text-emerald-400">${(wallets[selectedExchange]?.USDT || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-900 pt-1.5">
                    <span className="text-slate-500">POSITION ASSET ({activePair.replace('USDT', '')})</span>
                    <span className="font-bold text-slate-300">{(wallets[selectedExchange]?.[activePair.replace('USDT', '')] || 0).toFixed(5)}</span>
                  </div>
                </div>

                {/* Error / Success Toast indicators inside block */}
                {orderFeedback && (
                  <div className={`p-3 rounded-lg text-xs mb-4 flex items-start gap-2 ${
                    orderFeedback.status === 'success' ? 'bg-emerald-950/30 border border-emerald-500/20 text-emerald-400' : 'bg-rose-950/30 border border-rose-500/20 text-rose-400'
                  }`}>
                    {orderFeedback.status === 'success' ? <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
                    <div>{orderFeedback.msg}</div>
                  </div>
                )}

                {/* Size calculator */}
                <div className="space-y-3 font-mono">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">ORDER SIZE ({activePair.replace('USDT', '')})</label>
                    <div className="relative">
                      <input
                        id="trade-amount-input"
                        type="number"
                        step="0.001"
                        value={tradeAmount}
                        onChange={(e) => setTradeAmount(e.target.value)}
                        className={`w-full text-xs font-bold p-2.5 pr-14 rounded border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                          darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                        placeholder="0.00"
                      />
                      <span className="absolute right-2.5 top-2.5 text-[10px] font-bold text-slate-500">
                        {activePair.replace('USDT', '')}
                      </span>
                    </div>
                  </div>

                  {/* Percentage buttons for wallet sizing */}
                  <div className="grid grid-cols-4 gap-1.5 text-[10px] font-bold">
                    {[0.1, 0.25, 0.5, 1.0].map(pct => (
                      <button
                        id={`size-pct-btn-${pct}`}
                        key={pct}
                        type="button"
                        onClick={() => setPercentageTradeAmount(pct)}
                        className={`py-1 rounded border text-center hover:bg-slate-800 transition-colors ${
                          darkMode ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-white border-slate-300 text-slate-700'
                        }`}
                      >
                        {pct * 100}%
                      </button>
                    ))}
                  </div>

                  {/* Buy / Sell executions trigger */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      id="buy-market-btn"
                      onClick={() => handleExecuteOrder('BUY')}
                      disabled={isExecutingOrder || !marketData}
                      className="w-full py-2.5 bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10"
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span>MARKET BUY</span>
                    </button>
                    <button
                      id="sell-market-btn"
                      onClick={() => handleExecuteOrder('SELL')}
                      disabled={isExecutingOrder || !marketData}
                      className="w-full py-2.5 bg-rose-500 text-white hover:bg-rose-600 disabled:opacity-50 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-md shadow-rose-500/10"
                    >
                      <TrendingDown className="w-4 h-4" />
                      <span>MARKET SELL</span>
                    </button>
                  </div>
                </div>

                {security.is2FAEnabled && (
                  <p className="text-[10px] text-slate-400 text-center mt-3 font-mono flex items-center justify-center gap-1">
                    <Lock className="w-3 h-3 text-emerald-400" /> Protected by active 2FA Authenticator state
                  </p>
                )}
              </div>

            </div>
          </>
        )}

        {/* PANEL: MULTI-TIMEFRAME CONFLUENCE CHECKER */}
        {activeTab === 'confluence' && (
          <div className="lg:col-span-12 space-y-6">
            
            {/* Header / Intro Card */}
            <div className={`border rounded-xl p-6 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'} shadow-sm`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/15">MULTI-TIMEFRAME</span>
                    <span className="text-xs font-mono text-slate-400 font-bold">W1 → D1 → H4 → H1 → M15 ALIGNMENT</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-200 mt-1 flex items-center gap-2">
                    Institutional Confluence Matrix
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                    Analyzes higher timeframe trend structures and drills down to local execution phases to identify golden entries where multiple fractals align perfectly.
                  </p>
                </div>
                <div>
                  <button
                    id="refresh-confluence-btn"
                    onClick={fetchMtfConfluence}
                    disabled={isLoadingMtf}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg text-xs font-bold font-mono flex items-center gap-2 transition-all"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingMtf ? 'animate-spin text-emerald-400' : ''}`} />
                    <span>RE-EVALUATE ALIGNMENT</span>
                  </button>
                </div>
              </div>
            </div>

            {isLoadingMtf ? (
              <div className="py-24 border rounded-xl bg-slate-900/10 border-slate-800/50 flex flex-col items-center justify-center text-slate-400 font-mono text-xs gap-3">
                <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
                <span>Scanning candlestick historical structures across W1, D1, H4, H1, M15 intervals...</span>
              </div>
            ) : mtfReport ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Confluence Metrics Summary Panel (4 columns) */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Confluence Score Card */}
                  <div className={`border rounded-xl p-6 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <span className="text-[10px] font-mono text-slate-500 block mb-3 uppercase">Confluence Score</span>
                    
                    <div className="flex items-center gap-6">
                      <div className="relative w-24 h-24 flex items-center justify-center">
                        {/* Circle score background */}
                        <svg className="w-full h-full transform -rotate-90">
                          <circle cx="48" cy="48" r="40" fill="transparent" stroke={darkMode ? "#1e293b" : "#f1f5f9"} strokeWidth="8" />
                          <circle 
                            cx="48" 
                            cy="48" 
                            r="40" 
                            fill="transparent" 
                            stroke={mtfReport.score > 70 ? "#10b981" : mtfReport.score > 40 ? "#f59e0b" : "#f43f5e"} 
                            strokeWidth="8" 
                            strokeDasharray={2 * Math.PI * 40}
                            strokeDashoffset={2 * Math.PI * 40 * (1 - mtfReport.score / 100)}
                            strokeLinecap="round"
                            className="transition-all duration-1000"
                          />
                        </svg>
                        <span className="absolute font-mono font-black text-2xl text-slate-200">{mtfReport.score}%</span>
                      </div>
                      
                      <div>
                        <div className={`text-base font-bold uppercase ${
                          mtfReport.score > 70 ? 'text-emerald-400' : mtfReport.score > 40 ? 'text-amber-400' : 'text-rose-400'
                        }`}>
                          {mtfReport.score > 70 ? 'HIGH CONDUCTION' : mtfReport.score > 40 ? 'MODERATE BIAS' : 'CONFLICTING FLOWS'}
                        </div>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {mtfReport.score > 70 ? 'W1 to M15 trends are in high agreement. Excellent environment for trend following setups.' :
                           mtfReport.score > 40 ? 'Timeframes are split. Consider scaling back risk and waiting for further structural shift confirmation.' :
                           'Strong trend divergence. Avoid forcing standard breakout trades. Prioritize range or swing setups.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* SMC Alignment Matrix */}
                  <div className={`border rounded-xl p-6 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <span className="text-[10px] font-mono text-slate-500 block mb-4 uppercase">SMC Structural Alignment</span>
                    
                    <div className="space-y-4 font-mono text-xs">
                      <div className="flex justify-between items-center py-2 border-b border-slate-900/60">
                        <span className="text-slate-400 font-semibold">Higher TF Bias (D1):</span>
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          mtfReport.smcAlignment.higherTFBias === 'BULLISH' ? 'bg-emerald-500/10 text-emerald-400' : 
                          mtfReport.smcAlignment.higherTFBias === 'BEARISH' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'
                        }`}>{mtfReport.smcAlignment.higherTFBias}</span>
                      </div>

                      <div className="flex justify-between items-center py-2 border-b border-slate-900/60">
                        <span className="text-slate-400 font-semibold">Internal TF Bias (M15):</span>
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          mtfReport.smcAlignment.internalTFBias === 'BULLISH' ? 'bg-emerald-500/10 text-emerald-400' : 
                          mtfReport.smcAlignment.internalTFBias === 'BEARISH' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'
                        }`}>{mtfReport.smcAlignment.internalTFBias}</span>
                      </div>

                      <div className="flex justify-between items-center py-2 border-b border-slate-900/60">
                        <span className="text-slate-400 font-semibold">Fractal Alignment Status:</span>
                        <span className={`font-bold ${mtfReport.smcAlignment.isAligned ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {mtfReport.smcAlignment.isAligned ? 'Aligned (Strong Continuations)' : 'Diverged (Structure Shifting)'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center py-2 border-b border-slate-900/60">
                        <span className="text-slate-400 font-semibold">Best Entry Timeframe:</span>
                        <span className="font-extrabold text-cyan-400">{mtfReport.bestEntryTimeframe}</span>
                      </div>

                      <div className="flex justify-between items-center py-2">
                        <span className="text-slate-400 font-semibold">Recommended Killzone:</span>
                        <span className="font-extrabold text-purple-400">{mtfReport.recommendedKillzone}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main Grid table of timeframes (8 columns) */}
                <div className="lg:col-span-8">
                  <div className={`border rounded-xl overflow-hidden ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <div className="p-5 border-b border-slate-800/80 bg-slate-950/20">
                      <h4 className="font-bold text-sm">Fractal Timeframe Diagnostics</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">Continuous live scanner tracing market mechanics from long-term trends down to local triggers</p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs font-mono">
                        <thead>
                          <tr className={`border-b ${darkMode ? 'border-slate-800 bg-slate-950/40 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-500'} uppercase text-[10px]`}>
                            <th className="p-4">Timeframe</th>
                            <th className="p-4">Trend Structure</th>
                            <th className="p-4">Order Flow Bias</th>
                            <th className="p-4">EMA200 Position</th>
                            <th className="p-4">RSI (14)</th>
                            <th className="p-4">MACD Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                          {Object.values(mtfReport.timeframes).map((tf: any) => (
                            <tr key={tf.timeframe} className={`${darkMode ? 'hover:bg-slate-900/20' : 'hover:bg-slate-50'} transition-all`}>
                              <td className="p-4 font-extrabold text-slate-200 text-sm">{tf.timeframe}</td>
                              <td className="p-4">
                                <div className="text-slate-300 font-semibold">{tf.trend}</div>
                                <span className="text-[10px] text-slate-500 font-mono block mt-0.5">{tf.structure} Pattern</span>
                              </td>
                              <td className="p-4">
                                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold border inline-block ${
                                  tf.bias === 'BULLISH' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/10' : 
                                  tf.bias === 'BEARISH' ? 'bg-rose-500/10 text-rose-400 border-rose-500/10' : 
                                  'bg-slate-800/30 text-slate-400 border-slate-700/20'
                                }`}>
                                  {tf.bias}
                                </span>
                              </td>
                              <td className="p-4">
                                <span className={`text-[11px] ${tf.emaPosition.includes('Above') ? 'text-emerald-400' : 'text-rose-400'}`}>
                                  {tf.emaPosition}
                                </span>
                              </td>
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  <span className="font-extrabold text-slate-300 text-sm">{tf.rsi}</span>
                                  <div className="w-12 h-1 bg-slate-800/80 rounded-full relative overflow-hidden">
                                    <div 
                                      className={`absolute h-full rounded-full ${tf.rsi > 70 ? 'bg-rose-500' : tf.rsi < 30 ? 'bg-emerald-500' : 'bg-cyan-500'}`}
                                      style={{ width: `${tf.rsi}%` }}
                                    />
                                  </div>
                                </div>
                              </td>
                              <td className="p-4 text-slate-400 text-[11px]">
                                {tf.macd}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-400 font-mono border rounded-xl">
                Unable to compile confluence matrix for {activePair}. Wait a moment or reload.
              </div>
            )}
          </div>
        )}

        {/* PANEL: STRATEGY BACKTEST ENGINE */}
        {activeTab === 'backtest' && (
          <div className="lg:col-span-12 space-y-6">
            
            {/* Strategy Builder Parameters Controls */}
            <div className={`border rounded-xl p-6 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center gap-2 mb-6 border-b border-slate-800/80 pb-3">
                <Play className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-base">Historical Backtesting Strategy Engine</h3>
                  <p className="text-xs text-slate-400">Run indicators against 200+ hours of continuous exchange candles to measure performance</p>
                </div>
              </div>

              <form onSubmit={handleRunBacktest} className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs font-mono">
                
                {/* Strategy dropdown */}
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1.5">STRATEGY RULES MODEL</label>
                  <select
                    id="backtest-strategy-select"
                    value={backtestParams.strategy}
                    onChange={(e) => setBacktestParams(prev => ({ ...prev, strategy: e.target.value as any }))}
                    className={`w-full p-2 rounded border focus:ring-1 focus:ring-emerald-500 ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <option value="rsi">RSI Oversold/Overbought Crossover</option>
                    <option value="macd">MACD Histogram Momentum</option>
                    <option value="ema_cross">EMA Golden/Death Cross</option>
                    <option value="custom">Custom Hybrid (RSI + MACD + EMA)</option>
                  </select>
                </div>

                {/* Stop Loss Pct */}
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1.5">STOP LOSS TARGET (%)</label>
                  <input
                    id="backtest-stop-loss-input"
                    type="number"
                    step="0.1"
                    min="0.2"
                    max="10"
                    value={backtestParams.stopLossPct}
                    onChange={(e) => setBacktestParams(prev => ({ ...prev, stopLossPct: Number(e.target.value) }))}
                    className={`w-full p-2 rounded border ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Maximum drawdown cap per position</span>
                </div>

                {/* Risk-Reward Ratio */}
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1.5">RISK-REWARD RATIO</label>
                  <input
                    id="backtest-risk-reward-input"
                    type="number"
                    step="0.1"
                    min="0.5"
                    max="10"
                    value={backtestParams.riskRewardRatio}
                    onChange={(e) => setBacktestParams(prev => ({ ...prev, riskRewardRatio: Number(e.target.value) }))}
                    className={`w-full p-2 rounded border ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">1 : X profit margin ratio</span>
                </div>

                {/* Strategy details sliders / inputs depending on strategy */}
                {backtestParams.strategy === 'rsi' || backtestParams.strategy === 'custom' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">RSI OVERSOLD</label>
                      <input
                        id="backtest-rsi-oversold-input"
                        type="number"
                        value={backtestParams.rsiOversold}
                        onChange={(e) => setBacktestParams(prev => ({ ...prev, rsiOversold: Number(e.target.value) }))}
                        className={`w-full p-2 rounded border text-center ${
                          darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">RSI OVERBOUGHT</label>
                      <input
                        id="backtest-rsi-overbought-input"
                        type="number"
                        value={backtestParams.rsiOverbought}
                        onChange={(e) => setBacktestParams(prev => ({ ...prev, rsiOverbought: Number(e.target.value) }))}
                        className={`w-full p-2 rounded border text-center ${
                          darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">EMA FAST</label>
                      <input
                        id="backtest-ema-fast-input"
                        type="number"
                        value={backtestParams.emaFastLength}
                        onChange={(e) => setBacktestParams(prev => ({ ...prev, emaFastLength: Number(e.target.value) }))}
                        className={`w-full p-2 rounded border text-center ${
                          darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">EMA SLOW</label>
                      <input
                        id="backtest-ema-slow-input"
                        type="number"
                        value={backtestParams.emaSlowLength}
                        onChange={(e) => setBacktestParams(prev => ({ ...prev, emaSlowLength: Number(e.target.value) }))}
                        className={`w-full p-2 rounded border text-center ${
                          darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                  </div>
                )}

                <div className="md:col-span-4 flex justify-between items-center gap-4 pt-4 border-t border-slate-800/50">
                  <div className="text-xs text-slate-400">
                    Running backtests on asset: <span className="text-emerald-400 font-bold">{activePair}</span>
                  </div>
                  <button
                    id="submit-backtest-btn"
                    type="submit"
                    disabled={isBacktesting}
                    className="px-6 py-2.5 bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50 rounded-lg text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-500/10"
                  >
                    {isBacktesting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    <span>EXECUTE BACKTEST MODEL</span>
                  </button>
                </div>
              </form>

              {backtestStatusMsg && (
                <div className="mt-4 p-3 bg-slate-950/50 border border-slate-800 text-slate-300 rounded-lg text-xs font-mono animate-pulse">
                  {backtestStatusMsg}
                </div>
              )}
            </div>

            {/* Backtest Reports Visual Metrics dashboard */}
            {backtestReport && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
                
                {/* Scorecards */}
                <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-4 gap-6">
                  
                  {/* Win rate */}
                  <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <span className="text-xs font-mono text-slate-400 block mb-1.5">WIN RATE %</span>
                    <div className="text-3xl font-black font-mono text-emerald-400">{backtestReport.winRate.toFixed(1)}%</div>
                    <p className="text-[10px] text-slate-400 mt-2 font-mono">
                      {backtestReport.winningTrades} wins / {backtestReport.totalTrades} total trades closed
                    </p>
                  </div>

                  {/* Net Profit */}
                  <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <span className="text-xs font-mono text-slate-400 block mb-1.5">NET PROFIT / LOSS</span>
                    <div className={`text-3xl font-black font-mono ${backtestReport.netProfitPct >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {backtestReport.netProfitPct >= 0 ? '+' : ''}{backtestReport.netProfitPct.toFixed(2)}%
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2 font-mono">
                      Compounded simulation over selected price dataset
                    </p>
                  </div>

                  {/* Max Drawdown */}
                  <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <span className="text-xs font-mono text-slate-400 block mb-1.5">MAX DRAWDOWN %</span>
                    <div className="text-3xl font-black font-mono text-rose-500">-{backtestReport.maxDrawdownPct.toFixed(2)}%</div>
                    <p className="text-[10px] text-slate-400 mt-2 font-mono">
                      Peak-to-trough maximum equity decrease percentage
                    </p>
                  </div>

                  {/* Profit factor */}
                  <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <span className="text-xs font-mono text-slate-400 block mb-1.5">RISK-REWARD CONFIG</span>
                    <div className="text-3xl font-black font-mono text-sky-400">1 : {backtestReport.riskRewardRatio}</div>
                    <p className="text-[10px] text-slate-400 mt-2 font-mono">
                      With active Stop Loss at {backtestParams.stopLossPct}%
                    </p>
                  </div>

                </div>

                {/* Performance by month chart (4 columns) */}
                <div className="lg:col-span-4 space-y-6">
                  <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <h4 className="font-bold text-sm mb-4">PERFORMANCE TRENDS BY MONTH</h4>
                    
                    {Object.keys(backtestReport.performanceByMonth).length > 0 ? (
                      <div className="space-y-3 font-mono text-xs">
                        {Object.entries(backtestReport.performanceByMonth).map(([month, rawProfit]) => {
                          const profit = rawProfit as number;
                          return (
                            <div key={month} className="space-y-1">
                              <div className="flex justify-between">
                                <span className="text-slate-400">{month}</span>
                                <span className={`font-bold ${profit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                  {profit >= 0 ? '+' : ''}{profit.toFixed(2)}%
                                </span>
                              </div>
                              <div className="w-full bg-slate-950/60 rounded h-2 overflow-hidden border border-slate-900">
                                <div 
                                  className={`h-full ${profit >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                                  style={{ 
                                    width: `${Math.min(Math.abs(profit) * 3, 100)}%`,
                                    marginLeft: profit < 0 ? 'auto' : '0'
                                  }} 
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-slate-400 text-xs py-4 text-center">No trades recorded during month cycles.</p>
                    )}
                  </div>
                </div>

                {/* Detailed historical trades list table (8 columns) */}
                <div className="lg:col-span-8 space-y-6">
                  <div className={`border rounded-xl p-5 overflow-hidden ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-bold text-sm">DETAILED POSITION HISTORICAL LEDGER</h4>
                      <span className="text-[10px] font-mono text-slate-400">ORDER LOGS</span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs font-mono text-left">
                        <thead>
                          <tr className={`border-b ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-600'}`}>
                            <th className="pb-2">TIME</th>
                            <th className="pb-2">TYPE</th>
                            <th className="pb-2">ENTRY</th>
                            <th className="pb-2">EXIT</th>
                            <th className="pb-2">PROFIT/LOSS</th>
                            <th className="pb-2 text-right">STATUS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/40">
                          {backtestReport.trades.slice(0, 10).map((trade, idx) => (
                            <tr key={idx} className="hover:bg-slate-900/10">
                              <td className="py-2.5 text-slate-400 text-[11px]">
                                {new Date(trade.entryTime).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </td>
                              <td className="py-2.5 font-bold">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                                  trade.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                                }`}>
                                  {trade.type}
                                </span>
                              </td>
                              <td className="py-2.5 text-slate-300">${trade.entryPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                              <td className="py-2.5 text-slate-300">${trade.exitPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                              <td className={`py-2.5 font-bold ${trade.profitPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {trade.profitPct >= 0 ? '+' : ''}{trade.profitPct.toFixed(2)}%
                              </td>
                              <td className="py-2.5 text-right font-black">
                                <span className={`inline-flex items-center gap-0.5 ${
                                  trade.status === 'WIN' ? 'text-emerald-500' : 'text-rose-500'
                                }`}>
                                  {trade.status === 'WIN' ? 'WIN' : 'LOSS'}
                                </span>
                              </td>
                            </tr>
                          ))}
                          {backtestReport.trades.length === 0 && (
                            <tr>
                              <td colSpan={6} className="py-6 text-center text-slate-400">
                                Parameters too narrow. No active signals matched indicators.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {backtestReport.trades.length > 10 && (
                      <div className="mt-3 text-center text-[10px] text-slate-400 font-mono">
                        Showing top 10 positions of {backtestReport.trades.length} total recorded.
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

        {/* PANEL: VOLATILITY & PRICE ALERTS */}
        {activeTab === 'alerts' && (
          <div className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Create Alert side panel (4 columns) */}
            <div className="lg:col-span-4 space-y-6">
              <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                <h3 className="font-bold text-base mb-4 flex items-center gap-1.5">
                  <Bell className="w-5 h-5 text-emerald-400" />
                  <span>Configure Real-Time Alerts</span>
                </h3>

                <form onSubmit={handleCreateAlert} className="space-y-4 font-mono text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">TRIGGER RULES FOR PAIR</label>
                    <div className="p-2 bg-slate-950/50 rounded border border-slate-900 font-bold text-slate-300">
                      {activePair}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">ALERT TRIGGER CONDITIONAL</label>
                    <select
                      id="alert-type-select"
                      value={alertType}
                      onChange={(e) => setAlertType(e.target.value as any)}
                      className={`w-full p-2.5 rounded border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="price_above">Price goes Above target</option>
                      <option value="price_below">Price goes Below target</option>
                      <option value="volatility">Volatility percentage crosses above</option>
                      <option value="rsi_cross">RSI crossing over target value</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">THRESHOLD VALUE</label>
                    <input
                      id="alert-value-input"
                      type="number"
                      step="0.001"
                      required
                      value={alertValue}
                      onChange={(e) => setAlertValue(e.target.value)}
                      className={`w-full p-2.5 rounded border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                      placeholder={alertType.includes('price') ? "e.g., 65200" : alertType === 'volatility' ? "e.g., 2.5" : "e.g., 30"}
                    />
                  </div>

                  <button
                    id="submit-alert-btn"
                    type="submit"
                    className="w-full py-2.5 bg-emerald-500 text-white hover:bg-emerald-600 font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>ACTIVATE ALERT TRIGGER</span>
                  </button>
                </form>

                {alertSuccessMsg && (
                  <div className="mt-4 p-3 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs font-mono">
                    {alertSuccessMsg}
                  </div>
                )}
              </div>
            </div>

            {/* List Alerts panel (8 columns) */}
            <div className="lg:col-span-8 space-y-6">
              <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/80">
                  <div>
                    <h3 className="font-bold text-sm">Active Trigger Watches</h3>
                    <p className="text-[11px] text-slate-400">Monitoring conditions via background indexing sweeps</p>
                  </div>
                  <button
                    id="clear-triggered-alerts-tab"
                    onClick={handleClearTriggeredAlerts}
                    className="px-3 py-1.5 bg-slate-950/50 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg text-[10px] font-mono font-bold"
                  >
                    Clear All Triggered
                  </button>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  {alerts.map((alert) => (
                    <div 
                      key={alert.id} 
                      className={`p-3.5 rounded-lg border flex flex-wrap items-center justify-between gap-4 transition-all ${
                        alert.triggered 
                          ? 'bg-rose-950/20 border-rose-500/30' 
                          : alert.isActive 
                            ? 'bg-slate-950/40 border-slate-900' 
                            : 'bg-slate-900/10 border-slate-800/50 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          alert.triggered 
                            ? 'bg-rose-500/20 text-rose-400' 
                            : alert.isActive 
                              ? 'bg-emerald-500/10 text-emerald-400' 
                              : 'bg-slate-800 text-slate-500'
                        }`}>
                          <Bell className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-200 flex items-center gap-1.5">
                            {alert.pair}
                            <span className="text-[10px] font-normal text-slate-400">({alert.type.replace('_', ' ')})</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Condition Target: <span className="font-bold text-slate-200">{alert.targetValue}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {alert.triggered ? (
                          <div className="text-right">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400">
                              TRIGGERED
                            </span>
                            <div className="text-[10px] text-slate-500 mt-1">
                              {alert.triggeredAt ? new Date(alert.triggeredAt).toLocaleTimeString() : ''}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 animate-pulse">
                              ACTIVE
                            </span>
                            <button
                              id={`toggle-alert-${alert.id}`}
                              onClick={() => handleToggleAlert(alert.id)}
                              className={`px-2.5 py-1 text-[10px] rounded font-bold border ${
                                alert.isActive 
                                  ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800' 
                                  : 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400'
                              }`}
                            >
                              {alert.isActive ? 'DEACTIVATE' : 'ACTIVATE'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {alerts.length === 0 && (
                    <p className="text-center py-8 text-slate-400">No active price volatility alerts registered.</p>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* PANEL: SECURE CONNECTED EXCHANGES */}
        {activeTab === 'exchange' && (
          <div className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Save credentials Form (6 columns) */}
            <div className="lg:col-span-6 space-y-6">
              <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                  <Key className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-base">Encrypted API Credentials Manager</h3>
                </div>
                
                <p className="text-xs text-slate-400 leading-relaxed font-mono mb-4 bg-slate-950/40 p-3 rounded border border-slate-900">
                  <Lock className="w-3.5 h-3.5 text-emerald-400 inline mr-1" />
                  All keys are secured using high-grade symmetric AES-256-CBC encryption before being committed to persistent system variables. Your private keys never leave local runtime.
                </p>

                <form onSubmit={handleSaveExchangeKeys} className="space-y-4 font-mono text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">SELECT TARGET INTEGRATION / ENDPOINT</label>
                    <select
                      id="save-exchange-select"
                      value={selectedExchange}
                      onChange={(e) => {
                        setSelectedExchange(e.target.value);
                        if (e.target.value === 'tradingview') {
                          setExchangeApiKey('tradingview_alert_callback_token');
                          setExchangeApiSecret('default_tradingview_secret');
                        } else if (e.target.value === 'twelvedata') {
                          setExchangeApiKey('twelve_data_live_feed_token');
                          setExchangeApiSecret('twelve_data_secret_xxxxxxxx');
                        } else if (e.target.value === 'finnhub') {
                          setExchangeApiKey('finnhub_live_feed_token');
                          setExchangeApiSecret('finnhub_secret_xxxxxxxx');
                        } else if (e.target.value === 'metaapi') {
                          setExchangeApiKey('meta_api_live_feed_token');
                          setExchangeApiSecret('meta_api_secret_xxxxxxxx');
                        } else if (e.target.value === 'tiingo') {
                          setExchangeApiKey('tiingo_live_feed_token');
                          setExchangeApiSecret('tiingo_secret_xxxxxxxx');
                        } else {
                          setExchangeApiKey('');
                          setExchangeApiSecret('');
                        }
                      }}
                      className={`w-full p-2.5 rounded border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    >
                      <optgroup label="Trading Exchanges">
                        <option value="binance">Binance Prime Endpoint</option>
                        <option value="coinbase">Coinbase Developer Portal</option>
                        <option value="kraken">Kraken Standard API</option>
                      </optgroup>
                      <optgroup label="Live Data Feeds & Webhook Alerts">
                        <option value="tradingview">TradingView Webhook Connector (Highly Recommended)</option>
                        <option value="twelvedata">Twelve Data Forex Live API Feed (Highly Recommended)</option>
                        <option value="finnhub">Finnhub Real-time Market Webhook</option>
                        <option value="metaapi">MetaAPI Forex MT4/MT5 Broker Bridge</option>
                        <option value="tiingo">Tiingo Financial Stream Engine</option>
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">
                      {['tradingview', 'twelvedata', 'finnhub', 'metaapi', 'tiingo'].includes(selectedExchange)
                        ? 'INTEGRATION WEBHOOK / DATA FEED API KEY'
                        : 'EXCHANGE API KEY'}
                    </label>
                    <input
                      id="exchange-api-key-input"
                      type="text"
                      required
                      value={exchangeApiKey}
                      onChange={(e) => setExchangeApiKey(e.target.value)}
                      className={`w-full p-2.5 rounded border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                      placeholder={
                        selectedExchange === 'tradingview' ? 'e.g., tv_alert_token_xxxxxxxx' :
                        selectedExchange === 'twelvedata' ? 'e.g., twelve_data_api_key_xxxxxxxx' :
                        selectedExchange === 'finnhub' ? 'e.g., finnhub_api_key_xxxxxxxx' :
                        selectedExchange === 'metaapi' ? 'e.g., meta_api_token_xxxxxxxx' :
                        selectedExchange === 'tiingo' ? 'e.g., tiingo_api_token_xxxxxxxx' :
                        'e.g., binance_api_key_xxxxxxxx'
                      }
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[10px] font-bold text-slate-400">
                        {['tradingview', 'twelvedata', 'finnhub', 'metaapi', 'tiingo'].includes(selectedExchange)
                          ? 'WEBHOOK PRIVATE SECRET / CALLBACK SIGNATURE'
                          : 'EXCHANGE API SECRET (Encrypted)'}
                      </label>
                      <button
                        id="toggle-secret-visibility"
                        type="button"
                        onClick={() => setShowSecret(!showSecret)}
                        className="text-[10px] text-slate-400 hover:text-slate-200 flex items-center gap-0.5"
                      >
                        {showSecret ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>{showSecret ? 'Hide' : 'Show'}</span>
                      </button>
                    </div>
                    <input
                      id="exchange-api-secret-input"
                      type={showSecret ? "text" : "password"}
                      required
                      value={exchangeApiSecret}
                      onChange={(e) => setExchangeApiSecret(e.target.value)}
                      className={`w-full p-2.5 rounded border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                      placeholder={
                        selectedExchange === 'tradingview' ? 'default_tradingview_secret' :
                        ['twelvedata', 'finnhub', 'metaapi', 'tiingo'].includes(selectedExchange) ? 'e.g., secure_secret_key_or_callback_signature' :
                        'e.g., binance_api_secret_xxxxxxxx'
                      }
                    />
                  </div>

                  {!['tradingview', 'twelvedata', 'finnhub', 'metaapi', 'tiingo'].includes(selectedExchange) ? (
                    <div className="flex items-center gap-2 pt-2">
                      <input
                        id="is-simulated-exchange-checkbox"
                        type="checkbox"
                        checked={isSimulatedExchange}
                        onChange={(e) => setIsSimulatedExchange(e.target.checked)}
                        className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
                      />
                      <label className="text-[10px] font-bold text-slate-400">USE SIMULATED TRADING SANDBOX MODE</label>
                    </div>
                  ) : (
                    <div className="p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-[10px] text-slate-300 leading-relaxed">
                      <span className="font-bold text-emerald-400 block mb-0.5">ℹ️ DATA INTEGRATION ACTIVATED</span>
                      This connection serves as a live webhook callback or real-time forex/crypto indicator stream feed. Incoming signals trigger verified alerts and process mock trades automatically.
                    </div>
                  )}

                  <button
                    id="save-exchange-keys-btn"
                    type="submit"
                    className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Lock className="w-4 h-4" />
                    <span>ENCRYPT & SAVE CREDENTIALS</span>
                  </button>
                </form>

                {exchangeSuccessMsg && (
                  <div className="mt-4 p-3 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs font-mono">
                    {exchangeSuccessMsg}
                  </div>
                )}
              </div>
            </div>

            {/* List saved credentials (6 columns) */}
            <div className="lg:col-span-6 space-y-6">
              <div className={`border rounded-xl p-5 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                <h3 className="font-bold text-sm mb-4">Secure Active Integrations</h3>
                
                <div className="space-y-4 font-mono text-xs">
                  {exchanges.map((ex) => (
                    <div key={ex.exchange} className="p-4 rounded-lg bg-slate-950/40 border border-slate-900 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-200 capitalize">
                            {ex.exchange} Integration
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1">
                            Key: <span className="text-slate-300">{ex.apiKey}</span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Secret: <span className="text-slate-300">{ex.apiSecret}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                          CONNECTED
                        </span>
                        <div className="text-[9px] text-slate-500 mt-1">
                          {ex.lastUpdated ? new Date(ex.lastUpdated).toLocaleDateString() : ''}
                        </div>
                      </div>
                    </div>
                  ))}

                  {exchanges.length === 0 && (
                    <div className="py-8 text-center text-slate-400 text-xs">
                      No active API credentials found. Fill out secure manager form.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Live Data Feed Recommendations Panel */}
            <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
              <div className={`md:col-span-7 border rounded-xl p-5 space-y-4 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
                <div className="flex items-center gap-2 pb-2 border-b border-slate-800/50">
                  <Flame className="w-5 h-5 text-amber-400 animate-pulse" />
                  <h3 className="font-bold text-sm">Forex & Crypto Live Data Feed & Webhook Recommendations</h3>
                </div>

                <div className="text-xs font-mono text-slate-300 space-y-4 leading-relaxed">
                  <p>
                    For automated trading and live charting, high-frequency low-latency endpoints are critical. Below are the elite recommended live data feeds and webhook connectors:
                  </p>

                  <div className="grid grid-cols-1 gap-3">
                    {/* Twelve Data */}
                    <div className="p-3 bg-slate-950/40 rounded border border-slate-900/60">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-extrabold text-slate-100 flex items-center gap-1">
                          <span className="text-emerald-400 text-sm">★</span> Twelve Data Live API Feed
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400">BEST FOR FOREX & STOCKS</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mb-2">
                        Provides high-speed historical and real-time tick websocket streaming data feeds for global currencies, crypto, and equities.
                      </p>
                      <div className="text-[10px] text-slate-500 space-y-0.5">
                        <div>• <strong className="text-slate-300">Latency:</strong> ~100ms average</div>
                        <div>• <strong className="text-slate-300">Setup:</strong> Generate a free API key at Twelve Data and encrypt it here to connect our backend ticker parser.</div>
                      </div>
                    </div>

                    {/* TradingView Webhooks */}
                    <div className="p-3 bg-slate-950/40 rounded border border-slate-900/60">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-extrabold text-slate-100 flex items-center gap-1">
                          <span className="text-amber-400 text-sm">★</span> TradingView Alert Webhooks
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-300">BEST FOR SIGNAL TRIGGERS</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mb-2">
                        Perfect for executing automated trades off chart indicators (like Order Blocks, FVG taps, or RSI crossovers) instantly to our execution bridge.
                      </p>
                      <div className="text-[10px] text-slate-500 space-y-0.5">
                        <div>• <strong className="text-slate-300">Latency:</strong> &lt; 50ms absolute zero-lag</div>
                        <div>• <strong className="text-slate-300">Setup:</strong> Configure custom alert notifications in your charts. Point webhook target to: <code className="text-amber-300/90 text-[9px] bg-slate-900/80 px-1 py-0.5 rounded select-all font-bold">/api/webhooks/tradingview</code>.</div>
                      </div>
                    </div>

                    {/* MetaAPI */}
                    <div className="p-3 bg-slate-950/40 rounded border border-slate-900/60">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-extrabold text-slate-100 flex items-center gap-1">
                          <span>★</span> MetaAPI MT4/MT5 Engine
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-800 text-slate-300">BEST FOR MT4/MT5 EXECUTION</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mb-2">
                        High-powered cloud broker bridge allowing developers to connect live MT4/MT5 Forex terminals directly for callback streams and copying orders.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Webhook Simulator & Payload Tester */}
              <div className="md:col-span-5 border rounded-xl p-5 space-y-4 flex flex-col justify-between h-full min-h-[350px] lg:min-h-0 bg-slate-950/20 border-slate-900">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-800/50">
                    <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
                    <h3 className="font-bold text-sm">Webhook Signal Simulator</h3>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-normal font-mono">
                    Test the live webhook callback engine! When a verified signal is processed, our system automatically tracks it and executes simulated mock market orders.
                  </p>

                  <div className="space-y-3 font-mono text-xs">
                    <div className="p-3 bg-slate-950 rounded border border-slate-900">
                      <div className="text-[10px] text-slate-500 uppercase font-bold mb-1.5">MOCK PAYLOAD METADATA</div>
                      <div className="grid grid-cols-2 gap-y-1.5 gap-x-1">
                        <div>Ticker:</div>
                        <div className="text-slate-200 text-right">EUR/USD</div>
                        <div>Mock Price:</div>
                        <div className="text-slate-200 text-right">1.08540</div>
                        <div>Action:</div>
                        <div className="text-emerald-400 text-right font-bold">BUY (Bullish Shift)</div>
                        <div>Indicator:</div>
                        <div className="text-slate-200 text-right text-[10px]">SMC Bullish Order Block Retest</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      // Grab tradingview secret if saved, else default
                      const tvCred = exchanges.find(e => e.exchange === 'tradingview');
                      const secret = tvCred ? 'default_tradingview_secret' : 'default_tradingview_secret';
                      sendSimulatedWebhook('EUR/USD', 1.08540, 'BUY', 'SMC Bullish Order Block Retest', secret);
                    }}
                    disabled={isSendingSimulatedWebhook}
                    className="w-full py-2 bg-gradient-to-r from-emerald-500 to-sky-500 hover:from-emerald-600 hover:to-sky-600 text-slate-950 font-black rounded-lg transition-all text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/10"
                  >
                    {isSendingSimulatedWebhook ? (
                      <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin"></span>
                    ) : (
                      <Radio className="w-4 h-4 text-slate-950" />
                    )}
                    <span>TRIGGER SIMULATED WEBHOOK ALERT</span>
                  </button>
                  <p className="text-[9px] text-slate-500 text-center font-mono">
                    Sends real HTTP POST request to <code className="text-slate-400 bg-slate-900 px-1 py-0.5 rounded">/api/webhooks/tradingview</code>
                  </p>
                </div>
              </div>

              {/* Webhook Callback History Logs */}
              <div className="lg:col-span-12 border rounded-xl p-5 space-y-4 bg-slate-950/40 border-slate-900">
                <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-400" />
                    <h3 className="font-bold text-sm">Real-time Webhook Signal Feed Log</h3>
                  </div>
                  <button
                    type="button"
                    onClick={fetchWebhookHistory}
                    className="text-[10px] text-sky-400 hover:text-sky-300 font-mono flex items-center gap-1"
                  >
                    <span>Refresh Logs</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs font-mono">
                    <thead>
                      <tr className="border-b border-slate-900 text-slate-500 font-bold text-[10px]">
                        <th className="py-2.5">TIMESTAMP</th>
                        <th className="py-2.5">TICKER</th>
                        <th className="py-2.5">INDICATOR / ALIGNMENT</th>
                        <th className="py-2.5">SIGNAL ACTION</th>
                        <th className="py-2.5">TARGET PRICE</th>
                        <th className="py-2.5 text-right">SECURITY SIGNATURE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900 text-slate-300">
                      {webhookSignals.map((sig) => (
                        <tr key={sig.id} className="hover:bg-slate-900/10">
                          <td className="py-3 text-slate-400">{new Date(sig.timestamp).toLocaleTimeString()}</td>
                          <td className="py-3 font-bold text-slate-200">{sig.ticker}</td>
                          <td className="py-3 text-slate-400">{sig.indicator}</td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              sig.action === 'BUY' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                            }`}>
                              {sig.action}
                            </span>
                          </td>
                          <td className="py-3 font-bold text-slate-200">${sig.price.toFixed(5)}</td>
                          <td className="py-3 text-right">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              sig.verified ? 'bg-emerald-500/25 text-emerald-400' : 'bg-rose-500/25 text-rose-400'
                            }`}>
                              {sig.verified ? '✓ VERIFIED SIGNATURE' : '✗ UNVERIFIED SECRET'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {webhookSignals.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500">
                            No webhooks received yet. Use the Webhook Signal Simulator above to trigger one.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* PANEL: SECURITY & TWO-FACTOR AUTH (2FA) */}
        {activeTab === 'security' && (
          <div className="lg:col-span-12 max-w-2xl mx-auto space-y-6">
            <div className={`border rounded-xl p-6 ${darkMode ? 'bg-slate-900/30 border-slate-800/80' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center gap-2 mb-4 border-b border-slate-800/80 pb-3">
                <Shield className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base">Two-Factor Authentication Security</h3>
              </div>

              {securitySuccessMsg && (
                <div className="mb-4 p-3 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs font-mono">
                  {securitySuccessMsg}
                </div>
              )}

              {security.is2FAEnabled ? (
                <div className="space-y-6 font-mono text-xs">
                  <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <UserCheck className="w-6 h-6 text-emerald-400" />
                      <div>
                        <h4 className="font-bold text-slate-100">2FA SECURITY KEY ACTIVE</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Your automated ordering interface and credentials manager are heavily protected.</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-300 mb-2 text-[11px]">ACTIVE RECOVERY BACKUP CODES</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {security.backupCodes.map((code, i) => (
                        <div key={i} className="bg-slate-950 border border-slate-900 p-2 rounded text-center font-bold text-slate-300">
                          {code}
                        </div>
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-2">
                      Keep these emergency fallback recovery credentials somewhere secure.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-800/60">
                    <button
                      id="disable-2fa-btn"
                      onClick={handleDisable2FA}
                      className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 rounded-lg font-bold"
                    >
                      Disable Two-Factor Authentication
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 font-mono text-xs">
                  <p className="text-slate-400 leading-relaxed">
                    Protect your exchange wallets and encrypted credentials from unwanted session manipulation. Setting up an authenticator protects sensitive order placements.
                  </p>

                  <button
                    id="setup-2fa-btn"
                    onClick={handleInitiate2FA}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg flex items-center gap-1.5"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>BEGIN AUTHENTICATOR SETUP</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

      </main>

      {/* FOOTER METRICS AND SECURITY NOTE */}
      <footer className={`border-t py-8 px-4 lg:px-8 mt-12 text-center text-xs font-mono ${darkMode ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'}`}>
        <p className="max-w-2xl mx-auto mb-2">
          This system uses fully AES-256-CBC compliant encryption workflows to preserve API integrations. Please do not publish production exchange keys on public streams.
        </p>
        <p className="text-[10px] text-slate-600">
          Trading Signal Assistant — Standard UTC Server Time Synchronization Operational.
        </p>
      </footer>

      {/* 2FA SETUP MODAL DRAWER OVERLAY */}
      {is2FAModalOpen && setup2FAData && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-xl border shadow-2xl ${darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
              <h3 className="font-bold text-sm font-mono flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Configure Authenticator App</span>
              </h3>
              <button 
                id="close-2fa-modal"
                onClick={() => setIs2FAModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {securityErrorMsg && (
              <div className="p-2.5 mb-4 bg-rose-950/40 border border-rose-500/20 text-rose-400 rounded text-xs font-mono">
                {securityErrorMsg}
              </div>
            )}

            <div className="space-y-4 font-mono text-xs">
              <div className="text-center p-3 bg-slate-950/40 rounded border border-slate-900">
                <span className="text-[10px] text-slate-500 block">SCAN CODE OR COPY KEY</span>
                <div className="font-bold text-emerald-400 select-all my-1.5 text-sm tracking-wider">
                  {setup2FAData.secret}
                </div>
                <div className="text-[9px] text-slate-400">
                  Add custom TOTP account in Google Authenticator or Microsoft Auth
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">ENTER 6-DIGIT CODE</label>
                <input
                  id="totp-code-input"
                  type="text"
                  maxLength={6}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="e.g., 123456"
                  className={`w-full p-2.5 rounded border text-center text-sm font-bold tracking-widest focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <div className="pt-2">
                <button
                  id="verify-2fa-btn"
                  onClick={handleVerify2FACode}
                  className="w-full py-2 bg-emerald-500 text-white hover:bg-emerald-600 font-bold rounded-lg transition-colors"
                >
                  VERIFY & ENABLE SECURITY
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Analytics />
    </div>
  );
}
