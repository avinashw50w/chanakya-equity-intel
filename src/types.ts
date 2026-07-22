export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  high52w: number;
  low52w: number;
  volume: number;
  
  // Fundamental metrics
  peRatio: number;
  industryPe: number;
  pbRatio: number;
  eps: number;
  debtToEquity: number;
  roe: number;
  dividendYield: number;
  revenueGrowthYoy: number;
  profitMargin: number;
  fiiHolding: number;
  diiHolding: number;
  fiiTrend: "BUYING" | "SELLING" | "STABLE";
  diiTrend: "BUYING" | "SELLING" | "STABLE";
  
  // Technical Indicators
  sma50: number;
  sma200: number;
  rsi: number;
  macdLine: number;
  signalLine: number;
  macdHist: number;
  bbUpper: number;
  bbLower: number;
  bbBasis: number;
  
  // Overview
  description: string;
  keyStrengths: string[];
  keyRisks: string[];
  
  // History data for charts
  history: { date: string; price: number; volume: number }[];
  
  // Recent Corporate Events
  corporateEvents: { 
    date: string; 
    title: string; 
    actionType?: "DIVIDEND" | "SPLIT" | "BONUS" | "RIGHTS" | "EARNINGS" | "AGM";
    exDate?: string;
    recordDate?: string;
    valueOrRatio?: string;
    impact: "High" | "Medium" | "Low"; 
    sentiment: "+ve" | "-ve" | "neutral";
    explanation: string;
    description: string; 
  }[];
  
  // Recent News with AI Sentiment analysis
  news?: {
    date: string;
    title: string;
    publisher?: string;
    link?: string;
    sentiment: "+ve" | "-ve" | "neutral";
    explanation: string;
  }[];

  // Upstox Instrument Metadata
  upstoxKey?: string;
  instrumentType?: string;
}

export interface UpstoxCorporateAction {
  id: string;
  symbol: string;
  companyName?: string;
  actionType: "DIVIDEND" | "SPLIT" | "BONUS" | "RIGHTS" | "EARNINGS" | "AGM";
  title: string;
  exDate: string;
  recordDate?: string;
  valueOrRatio?: string;
  impact: "High" | "Medium" | "Low";
  sentiment: "+ve" | "-ve" | "neutral";
  description: string;
  explanation: string;
}

export interface UpstoxApiStatus {
  connected: boolean;
  provider: "Upstox API v2";
  apiVersion: "v2";
  features: {
    marketQuotes: boolean;
    historicalCandles: boolean;
    corporateActions: boolean;
    marketNews: boolean;
    instrumentSearch: boolean;
  };
  tokenConfigured: boolean;
}

export interface RecommendationAnalysis {
  symbol: string;
  companyName: string;
  recommendation: "BUY" | "SELL" | "HOLD";
  conviction: "HIGH" | "MEDIUM" | "LOW";
  targetPrice: string | number;
  fiiDiiAnalysis: string;
  fundamentalAnalysis: string;
  technicalAnalysis: string;
  macroAnalysis: string;
  summary: string;
  alerts: string[];
  sources?: { title: string; url: string }[];
}

export interface GlobalAlert {
  id: string;
  title: string;
  severity: "critical" | "warning" | "info";
  sectorAffected: string;
  description: string;
  date: string;
}
