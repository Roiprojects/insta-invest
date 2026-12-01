// src/lib/stocks.ts

export interface MarketIndex {
  symbol: string;
  name: string;
  value: number;
  change: number;
  changePercent: number;
}

export interface StockQuote {
  symbol: string;
  name: string;
  category: "NIFTY 50" | "TECH" | "BANKING" | "AUTO" | "ENERGY" | "PHARMA";
  exchange: "NSE" | "BSE" | "NASDAQ";
  price: number;
  change: number;
  changePercent: number;
  open: number;
  prevClose: number;
  dayHigh: number;
  dayLow: number;
  week52High: number;
  week52Low: number;
  volume: string;
  marketCap: string;
  peRatio: number;
  pbRatio: number;
  industryPE: number;
  roe: number;
  dividendYield: number;
  isMostBought?: boolean;
  isTopGainer?: boolean;
  isTopLoser?: boolean;
  sparkline: number[];
  historical: { time: string; price: number }[];
  marketDepth: {
    buyTotal: number;
    sellTotal: number;
    buyOrders: { qty: number; price: number }[];
    sellOrders: { qty: number; price: number }[];
  };
}

export const INITIAL_INDICES: MarketIndex[] = [
  { symbol: "NIFTY 50", name: "NIFTY 50", value: 24285.40, change: 168.20, changePercent: 0.70 },
  { symbol: "SENSEX", name: "BSE SENSEX", value: 79980.15, change: 520.45, changePercent: 0.65 },
  { symbol: "BANK NIFTY", name: "NIFTY BANK", value: 52210.80, change: -45.10, changePercent: -0.09 },
  { symbol: "MIDCAP 100", name: "NIFTY MIDCAP", value: 58640.25, change: 412.30, changePercent: 0.71 },
];

export const INITIAL_STOCKS: StockQuote[] = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd",
    category: "ENERGY",
    exchange: "NSE",
    price: 2984.50,
    change: 32.40,
    changePercent: 1.10,
    open: 2955.00,
    prevClose: 2952.10,
    dayLow: 2942.00,
    dayHigh: 3012.00,
    week52Low: 2220.00,
    week52High: 3217.90,
    volume: "4.8M",
    marketCap: "₹20.19T",
    peRatio: 28.4,
    pbRatio: 2.1,
    industryPE: 24.2,
    roe: 10.8,
    dividendYield: 0.34,
    isMostBought: true,
    isTopGainer: true,
    sparkline: [2920, 2935, 2940, 2960, 2955, 2975, 2984.5],
    historical: [
      { time: "09:15", price: 2952 },
      { time: "10:30", price: 2968 },
      { time: "11:45", price: 2960 },
      { time: "13:00", price: 2978 },
      { time: "14:15", price: 2995 },
      { time: "15:30", price: 2984.5 },
    ],
    marketDepth: {
      buyTotal: 482100,
      sellTotal: 395400,
      buyOrders: [
        { qty: 1200, price: 2984.00 },
        { qty: 3450, price: 2983.50 },
        { qty: 8900, price: 2982.00 },
      ],
      sellOrders: [
        { qty: 2100, price: 2985.00 },
        { qty: 4500, price: 2985.50 },
        { qty: 7200, price: 2986.00 },
      ],
    },
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    category: "TECH",
    exchange: "NSE",
    price: 4120.75,
    change: -18.25,
    changePercent: -0.44,
    open: 4145.00,
    prevClose: 4139.00,
    dayLow: 4098.50,
    dayHigh: 4165.00,
    week52Low: 3313.00,
    week52High: 4585.00,
    volume: "2.1M",
    marketCap: "₹14.92T",
    peRatio: 31.8,
    pbRatio: 14.5,
    industryPE: 30.1,
    roe: 48.2,
    dividendYield: 1.35,
    isTopLoser: true,
    sparkline: [4150, 4140, 4130, 4110, 4125, 4115, 4120.75],
    historical: [
      { time: "09:15", price: 4140 },
      { time: "10:30", price: 4155 },
      { time: "11:45", price: 4130 },
      { time: "13:00", price: 4112 },
      { time: "14:15", price: 4118 },
      { time: "15:30", price: 4120.75 },
    ],
    marketDepth: {
      buyTotal: 184500,
      sellTotal: 242000,
      buyOrders: [
        { qty: 850, price: 4120.00 },
        { qty: 1400, price: 4118.50 },
        { qty: 3200, price: 4115.00 },
      ],
      sellOrders: [
        { qty: 1100, price: 4121.50 },
        { qty: 2800, price: 4123.00 },
        { qty: 5400, price: 4125.00 },
      ],
    },
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Ltd",
    category: "BANKING",
    exchange: "NSE",
    price: 1645.20,
    change: 14.80,
    changePercent: 0.91,
    open: 1632.00,
    prevClose: 1630.40,
    dayLow: 1630.10,
    dayHigh: 1658.00,
    week52Low: 1363.55,
    week52High: 1794.00,
    volume: "12.4M",
    marketCap: "₹12.52T",
    peRatio: 18.2,
    pbRatio: 2.8,
    industryPE: 16.5,
    roe: 16.4,
    dividendYield: 1.18,
    isMostBought: true,
    isTopGainer: true,
    sparkline: [1620, 1625, 1635, 1632, 1640, 1642, 1645.2],
    historical: [
      { time: "09:15", price: 1630 },
      { time: "10:30", price: 1638 },
      { time: "11:45", price: 1642 },
      { time: "13:00", price: 1639 },
      { time: "14:15", price: 1648 },
      { time: "15:30", price: 1645.2 },
    ],
    marketDepth: {
      buyTotal: 840000,
      sellTotal: 620000,
      buyOrders: [
        { qty: 4500, price: 1645.00 },
        { qty: 12000, price: 1644.50 },
        { qty: 25000, price: 1642.00 },
      ],
      sellOrders: [
        { qty: 6200, price: 1645.80 },
        { qty: 15400, price: 1646.50 },
        { qty: 28000, price: 1648.00 },
      ],
    },
  },
  {
    symbol: "INFY",
    name: "Infosys Ltd",
    category: "TECH",
    exchange: "NSE",
    price: 1885.60,
    change: 28.50,
    changePercent: 1.53,
    open: 1860.00,
    prevClose: 1857.10,
    dayLow: 1855.00,
    dayHigh: 1898.00,
    week52Low: 1358.35,
    week52High: 1991.45,
    volume: "6.9M",
    marketCap: "₹7.82T",
    peRatio: 29.5,
    pbRatio: 9.2,
    industryPE: 30.1,
    roe: 31.8,
    dividendYield: 2.12,
    isMostBought: true,
    isTopGainer: true,
    sparkline: [1845, 1850, 1865, 1870, 1880, 1875, 1885.6],
    historical: [
      { time: "09:15", price: 1857 },
      { time: "10:30", price: 1868 },
      { time: "11:45", price: 1874 },
      { time: "13:00", price: 1882 },
      { time: "14:15", price: 1894 },
      { time: "15:30", price: 1885.6 },
    ],
    marketDepth: {
      buyTotal: 520000,
      sellTotal: 340000,
      buyOrders: [
        { qty: 3200, price: 1885.00 },
        { qty: 7800, price: 1884.00 },
      ],
      sellOrders: [
        { qty: 4100, price: 1886.50 },
        { qty: 8900, price: 1888.00 },
      ],
    },
  },
  {
    symbol: "TATAMOTORS",
    name: "Tata Motors Ltd",
    category: "AUTO",
    exchange: "NSE",
    price: 978.40,
    change: 15.30,
    changePercent: 1.59,
    open: 965.00,
    prevClose: 963.10,
    dayLow: 960.50,
    dayHigh: 992.00,
    week52Low: 652.00,
    week52High: 1179.00,
    volume: "15.2M",
    marketCap: "₹3.59T",
    peRatio: 11.2,
    pbRatio: 3.4,
    industryPE: 22.8,
    roe: 34.6,
    dividendYield: 0.61,
    isTopGainer: true,
    isMostBought: true,
    sparkline: [955, 960, 968, 972, 980, 975, 978.4],
    historical: [
      { time: "09:15", price: 963 },
      { time: "10:30", price: 970 },
      { time: "11:45", price: 975 },
      { time: "13:00", price: 988 },
      { time: "14:15", price: 982 },
      { time: "15:30", price: 978.4 },
    ],
    marketDepth: {
      buyTotal: 1200000,
      sellTotal: 980000,
      buyOrders: [
        { qty: 15000, price: 978.00 },
        { qty: 32000, price: 977.50 },
      ],
      sellOrders: [
        { qty: 18000, price: 979.00 },
        { qty: 45000, price: 980.00 },
      ],
    },
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    category: "TECH",
    exchange: "NASDAQ",
    price: 12850.00,
    change: 320.00,
    changePercent: 2.55,
    open: 12550.00,
    prevClose: 12530.00,
    dayLow: 12510.00,
    dayHigh: 12980.00,
    week52Low: 3820.00,
    week52High: 13200.00,
    volume: "48.2M",
    marketCap: "₹298.5T",
    peRatio: 52.6,
    pbRatio: 41.2,
    industryPE: 45.0,
    roe: 78.4,
    dividendYield: 0.08,
    isTopGainer: true,
    sparkline: [12400, 12550, 12620, 12700, 12780, 12820, 12850],
    historical: [
      { time: "09:15", price: 12530 },
      { time: "10:30", price: 12640 },
      { time: "11:45", price: 12720 },
      { time: "13:00", price: 12810 },
      { time: "14:15", price: 12890 },
      { time: "15:30", price: 12850 },
    ],
    marketDepth: {
      buyTotal: 450000,
      sellTotal: 320000,
      buyOrders: [
        { qty: 450, price: 12845.00 },
        { qty: 1200, price: 12840.00 },
      ],
      sellOrders: [
        { qty: 620, price: 12855.00 },
        { qty: 1800, price: 12860.00 },
      ],
    },
  },
  {
    symbol: "ICICIBANK",
    name: "ICICI Bank Ltd",
    category: "BANKING",
    exchange: "NSE",
    price: 1260.40,
    change: 8.60,
    changePercent: 0.69,
    open: 1252.00,
    prevClose: 1251.80,
    dayLow: 1250.00,
    dayHigh: 1272.00,
    week52Low: 915.00,
    week52High: 1318.00,
    volume: "9.3M",
    marketCap: "₹8.86T",
    peRatio: 17.8,
    pbRatio: 2.9,
    industryPE: 16.5,
    roe: 18.2,
    dividendYield: 0.79,
    sparkline: [1245, 1250, 1255, 1258, 1262, 1259, 1260.4],
    historical: [
      { time: "09:15", price: 1252 },
      { time: "10:30", price: 1258 },
      { time: "11:45", price: 1265 },
      { time: "13:00", price: 1261 },
      { time: "14:15", price: 1268 },
      { time: "15:30", price: 1260.4 },
    ],
    marketDepth: {
      buyTotal: 620000,
      sellTotal: 580000,
      buyOrders: [
        { qty: 8500, price: 1260.00 },
        { qty: 16000, price: 1259.00 },
      ],
      sellOrders: [
        { qty: 9100, price: 1261.00 },
        { qty: 22000, price: 1262.00 },
      ],
    },
  },
  {
    symbol: "ITC",
    name: "ITC Ltd",
    category: "NIFTY 50",
    exchange: "NSE",
    price: 495.20,
    change: -2.30,
    changePercent: -0.46,
    open: 498.00,
    prevClose: 497.50,
    dayLow: 492.10,
    dayHigh: 501.00,
    week52Low: 399.30,
    week52High: 528.50,
    volume: "11.0M",
    marketCap: "₹6.18T",
    peRatio: 28.9,
    pbRatio: 7.8,
    industryPE: 26.5,
    roe: 29.5,
    dividendYield: 2.78,
    isTopLoser: true,
    sparkline: [498, 499, 497, 496, 494, 495, 495.2],
    historical: [
      { time: "09:15", price: 498 },
      { time: "10:30", price: 500 },
      { time: "11:45", price: 497 },
      { time: "13:00", price: 494 },
      { time: "14:15", price: 493 },
      { time: "15:30", price: 495.2 },
    ],
    marketDepth: {
      buyTotal: 920000,
      sellTotal: 1050000,
      buyOrders: [
        { qty: 25000, price: 495.00 },
        { qty: 60000, price: 494.50 },
      ],
      sellOrders: [
        { qty: 32000, price: 495.50 },
        { qty: 78000, price: 496.00 },
      ],
    },
  },
];

let liveStocks = [...INITIAL_STOCKS];
let liveIndices = [...INITIAL_INDICES];

export function getLiveStocks(): StockQuote[] {
  liveStocks = liveStocks.map((s) => {
    const jitterFactor = 1 + (Math.random() * 0.003 - 0.0015);
    const updatedPrice = parseFloat((s.price * jitterFactor).toFixed(2));
    const basePrice = s.price - s.change;
    const updatedChange = parseFloat((updatedPrice - basePrice).toFixed(2));
    const updatedPct = parseFloat(((updatedChange / basePrice) * 100).toFixed(2));
    const updatedSparkline = [...s.sparkline.slice(1), updatedPrice];

    return {
      ...s,
      price: updatedPrice,
      change: updatedChange,
      changePercent: updatedPct,
      dayHigh: Math.max(s.dayHigh, updatedPrice),
      dayLow: Math.min(s.dayLow, updatedPrice),
      sparkline: updatedSparkline,
    };
  });
  return liveStocks;
}

export function getLiveIndices(): MarketIndex[] {
  liveIndices = liveIndices.map((idx) => {
    const jitter = 1 + (Math.random() * 0.002 - 0.001);
    const updatedVal = parseFloat((idx.value * jitter).toFixed(2));
    const base = idx.value - idx.change;
    const updatedChange = parseFloat((updatedVal - base).toFixed(2));
    const updatedPct = parseFloat(((updatedChange / base) * 100).toFixed(2));

    return {
      ...idx,
      value: updatedVal,
      change: updatedChange,
      changePercent: updatedPct,
    };
  });
  return liveIndices;
}

export function getStockBySymbol(symbol: string): StockQuote | undefined {
  const stocks = getLiveStocks();
  return stocks.find((s) => s.symbol.toUpperCase() === symbol.toUpperCase());
}
