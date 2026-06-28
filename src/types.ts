export interface TechnicalIndicators {
  rsi: number[];
  macd: {
    macdLine: number[];
    signalLine: number[];
    histogram: number[];
  };
  emaFast: number[];
  emaSlow: number[];
  volatility: number; // current standard deviation percentage
  sma: number[];
}

export interface Candlestick {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketData {
  pair: string;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  candles: Candlestick[];
  indicators: TechnicalIndicators;
}

export interface BacktestParams {
  pair: string;
  strategy: 'rsi' | 'macd' | 'ema_cross' | 'custom' | 'smc' | 'ict';
  rsiOversold: number;
  rsiOverbought: number;
  macdFast: number;
  macdSlow: number;
  macdSignal: number;
  emaFastLength: number;
  emaSlowLength: number;
  riskRewardRatio: number; // e.g. 2.0 (1:2)
  stopLossPct: number; // e.g. 1.5%
}

export interface Trade {
  id: string;
  pair: string;
  type: 'BUY' | 'SELL';
  entryPrice: number;
  exitPrice: number;
  entryTime: string;
  exitTime: string;
  profitPct: number;
  pnl: number;
  status: 'WIN' | 'LOSS';
  reason: string;
  setupPattern?: string; // SMC/ICT setup patterns
  session?: string;
}

export interface BacktestReport {
  winRate: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  netProfitPct: number;
  maxDrawdownPct: number;
  riskRewardRatio: number;
  trades: Trade[];
  performanceByMonth: { [month: string]: number };
}

export interface AIAnalysisRequest {
  pair: string;
  price: number;
  timeframe: string;
  indicators: {
    rsi: number;
    macd: string; // "bullish crossover", etc.
    emaFast: number;
    emaSlow: number;
    trend: string;
  };
}

export interface AIAnalysisResult {
  pair: string;
  timestamp: string;
  direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  confidencePct: number;
  entryRange: string;
  target1: number;
  target2: number;
  stopLoss: number;
  rationale: string;
  indicatorsSummary: string;
  amdModelTag?: string; // SMC/ICT AMD phase
  session?: string; // Killzone session
  liquiditySweptInfo?: string; // Sweeps
  setupType?: string; // SMC setup type
  isFallback?: boolean; // True if API experienced 503 load spike
}

export interface PriceAlert {
  id: string;
  pair: string;
  type: 'price_above' | 'price_below' | 'volatility' | 'rsi_cross';
  targetValue: number;
  triggered: boolean;
  createdAt: string;
  triggeredAt?: string;
  isActive: boolean;
}

export interface ExchangeCredentials {
  exchange: string; // 'binance' | 'coinbase' | 'kraken'
  apiKey: string;
  apiSecret: string;
  passphrase?: string;
  isSimulated: boolean;
  status: 'connected' | 'error';
  lastUpdated: string;
}

export interface AutomatedOrder {
  id: string;
  pair: string;
  type: 'BUY' | 'SELL';
  price: number;
  amount: number;
  status: 'PENDING' | 'EXECUTED' | 'CANCELLED';
  exchange: string;
  timestamp: string;
}

export interface SecurityConfig {
  is2FAEnabled: boolean;
  isVerified2FA: boolean;
  secret2FA?: string;
  backupCodes: string[];
}

// SMC + ICT Setup Types
export interface OrderBlock {
  priceRange: string;
  type: 'BULLISH' | 'BEARISH';
  strength: number; // 1 to 5 stars
  status: 'Unmitigated' | 'Mitigated';
}

export interface FairValueGap {
  priceRange: string;
  type: 'BISY' | 'SIBY'; // Bullish / Bearish FVG
  status: 'Open' | 'Partially Filled' | 'Filled';
}

export interface SmcIctAnalysis {
  marketStructure: {
    trend: string;
    bias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    structureType: 'BOS' | 'CHOCH' | 'HH/HL' | 'LH/LL';
    amdPhase: 'Accumulation' | 'Manipulation' | 'Distribution';
  };
  premiumDiscount: {
    equilibrium: number;
    zone: 'Premium' | 'Discount' | 'Equilibrium';
    pricePct: number;
  };
  orderBlocks: OrderBlock[];
  fairValueGaps: FairValueGap[];
  liquidityMap: {
    buysideLiquidity: number;
    sellsideLiquidity: number;
    inducementLevel: number;
    lastSwept: string;
  };
  ictModel: {
    killzone: string;
    pdArray: string;
    oteFibLevel: string;
    entryModel: 'CISD' | 'Swing Failure' | 'OTE';
  };
  executionChecklist: {
    step1HTFBiasMatched: boolean;
    step2LiquiditySwept: boolean;
    step3MarketStructureShift: boolean;
    step4PdArrayTap: boolean;
    step5LtfConfirmation: boolean;
  };
}

// MTF Confluence Types
export interface MTFTimeframeData {
  timeframe: string;
  bias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  trend: string;
  emaPosition: string;
  rsi: number;
  macd: string;
  structure: 'BOS' | 'CHOCH' | 'HH/HL' | 'LH/LL' | 'Ranging';
}

export interface MTFConfluenceReport {
  pair: string;
  score: number; // 0-100%
  timeframes: { [tf: string]: MTFTimeframeData };
  smcAlignment: {
    higherTFBias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    internalTFBias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    isAligned: boolean;
  };
  bestEntryTimeframe: string;
  recommendedKillzone: string;
}
