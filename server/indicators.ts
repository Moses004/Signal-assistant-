import { Candlestick, TechnicalIndicators } from '../src/types';

// Calculate Simple Moving Average (SMA)
export function calculateSMA(prices: number[], length: number): number[] {
  const sma: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    if (i < length - 1) {
      sma.push(prices[i]); // Fill initial values with current price
      continue;
    }
    let sum = 0;
    for (let j = 0; j < length; j++) {
      sum += prices[i - j];
    }
    sma.push(sum / length);
  }
  return sma;
}

// Calculate Exponential Moving Average (EMA)
export function calculateEMA(prices: number[], length: number): number[] {
  const ema: number[] = [];
  if (prices.length === 0) return [];
  
  const k = 2 / (length + 1);
  let currentEma = prices[0];
  ema.push(currentEma);

  for (let i = 1; i < prices.length; i++) {
    currentEma = prices[i] * k + currentEma * (1 - k);
    ema.push(currentEma);
  }
  return ema;
}

// Calculate Relative Strength Index (RSI)
export function calculateRSI(prices: number[], length: number = 14): number[] {
  const rsi: number[] = [];
  if (prices.length === 0) return [];

  // Initialize with neutral values for items before we have enough data
  for (let i = 0; i < prices.length; i++) {
    if (i < length) {
      rsi.push(50);
      continue;
    }

    let gains = 0;
    let losses = 0;

    // Calculate initial averages
    for (let j = i - length + 1; j <= i; j++) {
      const diff = prices[j] - prices[j - 1];
      if (diff > 0) {
        gains += diff;
      } else {
        losses -= diff;
      }
    }

    let avgGain = gains / length;
    let avgLoss = losses / length;

    if (avgLoss === 0) {
      rsi.push(100);
    } else {
      const rs = avgGain / avgLoss;
      rsi.push(100 - 100 / (1 + rs));
    }
  }

  return rsi;
}

// Calculate MACD (Moving Average Convergence Divergence)
export function calculateMACD(
  prices: number[],
  fastLength: number = 12,
  slowLength: number = 26,
  signalLength: number = 9
): { macdLine: number[]; signalLine: number[]; histogram: number[] } {
  const emaFast = calculateEMA(prices, fastLength);
  const emaSlow = calculateEMA(prices, slowLength);
  
  const macdLine: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    macdLine.push(emaFast[i] - emaSlow[i]);
  }

  const signalLine = calculateEMA(macdLine, signalLength);
  const histogram: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    histogram.push(macdLine[i] - signalLine[i]);
  }

  return { macdLine, signalLine, histogram };
}

// Calculate historical volatility (as standard deviation of percentage change over 20 candles)
export function calculateVolatility(prices: number[], period: number = 20): number {
  if (prices.length < period) return 0.5; // Default safe estimate
  
  const changes: number[] = [];
  for (let i = prices.length - period; i < prices.length; i++) {
    const change = (prices[i] - prices[i - 1]) / prices[i - 1];
    changes.push(change);
  }

  const mean = changes.reduce((a, b) => a + b, 0) / changes.length;
  const variance = changes.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / changes.length;
  const stdDev = Math.sqrt(variance);
  
  // Return volatility percentage
  return stdDev * 100;
}

export function computeIndicators(candles: Candlestick[], params?: {
  rsiLength?: number;
  emaFastLength?: number;
  emaSlowLength?: number;
  smaLength?: number;
}): TechnicalIndicators {
  const closePrices = candles.map(c => c.close);
  
  const rsi = calculateRSI(closePrices, params?.rsiLength || 14);
  const macd = calculateMACD(closePrices);
  const emaFast = calculateEMA(closePrices, params?.emaFastLength || 12);
  const emaSlow = calculateEMA(closePrices, params?.emaSlowLength || 26);
  const sma = calculateSMA(closePrices, params?.smaLength || 20);
  const volatility = calculateVolatility(closePrices, 20);

  return {
    rsi,
    macd,
    emaFast,
    emaSlow,
    sma,
    volatility
  };
}
