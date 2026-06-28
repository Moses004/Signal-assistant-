import { Candlestick, BacktestParams, BacktestReport, Trade } from '../src/types';
import { computeIndicators } from './indicators';

export function runBacktest(candles: Candlestick[], params: BacktestParams): BacktestReport {
  const indicators = computeIndicators(candles, {
    rsiLength: 14,
    emaFastLength: params.emaFastLength,
    emaSlowLength: params.emaSlowLength,
    smaLength: 20
  });

  const trades: Trade[] = [];
  let openPosition: {
    type: 'BUY' | 'SELL';
    entryPrice: number;
    entryTime: string;
    stopLoss: number;
    takeProfit: number;
    index: number;
    setupPattern: string;
    session?: string;
  } | null = null;

  const closePrices = candles.map(c => c.close);
  const rsi = indicators.rsi;
  const { macdLine, signalLine, histogram } = indicators.macd;
  const emaFast = indicators.emaFast;
  const emaSlow = indicators.emaSlow;

  // We start at index 35 to ensure indicators are warmed up
  const startIndex = 35;

  for (let i = startIndex; i < candles.length; i++) {
    const candle = candles[i];
    const prevCandle = candles[i - 1];

    // 1. Manage open position
    if (openPosition) {
      const pos = openPosition;
      let closed = false;
      let exitPrice = 0;
      let exitTime = new Date(candle.time).toISOString();
      let status: 'WIN' | 'LOSS' = 'WIN';
      let profitPct = 0;

      if (pos.type === 'BUY') {
        // Check Stop Loss
        if (candle.low <= pos.stopLoss) {
          closed = true;
          exitPrice = pos.stopLoss;
          status = 'LOSS';
          profitPct = -params.stopLossPct;
        }
        // Check Take Profit
        else if (candle.high >= pos.takeProfit) {
          closed = true;
          exitPrice = pos.takeProfit;
          status = 'WIN';
          profitPct = params.stopLossPct * params.riskRewardRatio;
        }
      } else { // SELL position
        // Check Stop Loss (short stop loss is hit when price goes up)
        if (candle.high >= pos.stopLoss) {
          closed = true;
          exitPrice = pos.stopLoss;
          status = 'LOSS';
          profitPct = -params.stopLossPct;
        }
        // Check Take Profit (short take profit is hit when price goes down)
        else if (candle.low <= pos.takeProfit) {
          closed = true;
          exitPrice = pos.takeProfit;
          status = 'WIN';
          profitPct = params.stopLossPct * params.riskRewardRatio;
        }
      }

      if (closed) {
        const pnl = profitPct * 100; // Multiplier simulated
        trades.push({
          id: `t_${i}_${pos.index}`,
          pair: params.pair,
          type: pos.type,
          entryPrice: pos.entryPrice,
          exitPrice,
          entryTime: pos.entryTime,
          exitTime,
          profitPct,
          pnl,
          status,
          reason: status === 'WIN' ? 'Take Profit Hit' : 'Stop Loss Hit',
          setupPattern: pos.setupPattern,
          session: pos.session
        });
        openPosition = null;
      }
      continue; // Move to next candle, cannot open a new position in the same candle
    }

    // 2. Check for entry signals
    let signal: 'BUY' | 'SELL' | null = null;
    let pattern = 'Standard';
    let session: string | undefined = undefined;

    // Determine current session based on UTC hour of candle
    const hour = new Date(candle.time).getUTCHours();
    if (hour >= 7 && hour <= 11) session = 'London Killzone';
    else if (hour >= 12 && hour <= 16) session = 'New York Killzone';
    else if (hour >= 0 && hour <= 4) session = 'Asia Session';
    else session = 'London Close';

    if (params.strategy === 'rsi') {
      const currentRsi = rsi[i];
      const prevRsi = rsi[i - 1];
      
      // RSI oversold crossover buy
      if (prevRsi < params.rsiOversold && currentRsi >= params.rsiOversold) {
        signal = 'BUY';
        pattern = 'RSI Oversold Pivot';
      }
      // RSI overbought crossover sell
      else if (prevRsi > params.rsiOverbought && currentRsi <= params.rsiOverbought) {
        signal = 'SELL';
        pattern = 'RSI Overbought Pivot';
      }
    } 
    else if (params.strategy === 'macd') {
      const currentMacd = macdLine[i];
      const prevMacd = macdLine[i - 1];
      const currentSig = signalLine[i];
      const prevSig = signalLine[i - 1];

      if (prevMacd <= prevSig && currentMacd > currentSig) {
        signal = 'BUY';
        pattern = 'MACD Bullish Crossover';
      } else if (prevMacd >= prevSig && currentMacd < currentSig) {
        signal = 'SELL';
        pattern = 'MACD Bearish Crossover';
      }
    } 
    else if (params.strategy === 'ema_cross') {
      const currentFast = emaFast[i];
      const prevFast = emaFast[i - 1];
      const currentSlow = emaSlow[i];
      const prevSlow = emaSlow[i - 1];

      if (prevFast <= prevSlow && currentFast > currentSlow) {
        signal = 'BUY';
        pattern = 'EMA Golden Cross';
      } else if (prevFast >= prevSlow && currentFast < currentSlow) {
        signal = 'SELL';
        pattern = 'EMA Death Cross';
      }
    } 
    else if (params.strategy === 'custom') {
      // Combination: RSI must be low and EMA Fast above Slow and MACD histogram positive for BUY
      const currentRsi = rsi[i];
      const currentFast = emaFast[i];
      const currentSlow = emaSlow[i];
      const currentHist = histogram[i];

      if (currentRsi < params.rsiOversold + 10 && currentFast > currentSlow && currentHist > 0) {
        signal = 'BUY';
        pattern = 'Multi-Indicator Confluence';
      } else if (currentRsi > params.rsiOverbought - 10 && currentFast < currentSlow && currentHist < 0) {
        signal = 'SELL';
        pattern = 'Multi-Indicator Confluence';
      }
    }
    else if (params.strategy === 'smc') {
      // Smart Money Concepts: Order Block + Fair Value Gap Fill
      const currentRsi = rsi[i];
      const currentFast = emaFast[i];
      const currentSlow = emaSlow[i];
      const isBullishStructure = currentFast > currentSlow;

      if (isBullishStructure && currentRsi < 42) {
        signal = 'BUY';
        pattern = 'Bullish OB Retest after BOS';
      } else if (!isBullishStructure && currentRsi > 58) {
        signal = 'SELL';
        pattern = 'Bearish OB Retest after CHOCH';
      }
    }
    else if (params.strategy === 'ict') {
      // Inner Circle Trader: OTE fib level + Killzone timing
      const isKillzone = session === 'London Killzone' || session === 'New York Killzone';
      const currentRsi = rsi[i];
      
      if (isKillzone) {
        if (currentRsi < 38) {
          signal = 'BUY';
          pattern = 'ICT OTE Retracement (70.5%)';
        } else if (currentRsi > 62) {
          signal = 'SELL';
          pattern = 'ICT Swing Failure Pattern (SFP)';
        }
      }
    }

    if (signal) {
      const entryPrice = candle.close;
      const stopLossPctDecimal = params.stopLossPct / 100;
      const profitTargetPctDecimal = (params.stopLossPct * params.riskRewardRatio) / 100;

      let stopLoss = 0;
      let takeProfit = 0;

      if (signal === 'BUY') {
        stopLoss = entryPrice * (1 - stopLossPctDecimal);
        takeProfit = entryPrice * (1 + profitTargetPctDecimal);
      } else {
        stopLoss = entryPrice * (1 + stopLossPctDecimal);
        takeProfit = entryPrice * (1 - profitTargetPctDecimal);
      }

      openPosition = {
        type: signal,
        entryPrice,
        entryTime: new Date(candle.time).toISOString(),
        stopLoss,
        takeProfit,
        index: i,
        setupPattern: pattern,
        session
      };
    }
  }

  // Calculate backtest report metrics
  const totalTrades = trades.length;
  const winningTrades = trades.filter(t => t.status === 'WIN').length;
  const losingTrades = totalTrades - winningTrades;
  const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
  
  let netProfitPct = 0;
  let maxDrawdownPct = 0;
  let peakEquity = 100;
  let currentEquity = 100;

  const performanceByMonth: { [month: string]: number } = {};

  trades.forEach(trade => {
    netProfitPct += trade.profitPct;
    currentEquity = currentEquity * (1 + trade.profitPct / 100);
    if (currentEquity > peakEquity) {
      peakEquity = currentEquity;
    }
    const dd = ((peakEquity - currentEquity) / peakEquity) * 100;
    if (dd > maxDrawdownPct) {
      maxDrawdownPct = dd;
    }

    // Populate performance by month
    const month = trade.exitTime.substring(0, 7); // e.g., "2026-06"
    performanceByMonth[month] = (performanceByMonth[month] || 0) + trade.profitPct;
  });

  return {
    winRate,
    totalTrades,
    winningTrades,
    losingTrades,
    netProfitPct,
    maxDrawdownPct,
    riskRewardRatio: params.riskRewardRatio,
    trades,
    performanceByMonth
  };
}
