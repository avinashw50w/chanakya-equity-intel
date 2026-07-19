import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Star, 
  Sparkles, 
  AlertCircle, 
  AlertTriangle, 
  Info, 
  Calendar, 
  Activity, 
  FileText, 
  ExternalLink, 
  RefreshCw, 
  Globe, 
  UserCheck, 
  Compass, 
  BookOpen, 
  Layers, 
  ShieldAlert, 
  ChevronRight,
  Lightbulb,
  Users,
  TrendingUp as BulletIcon
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { Stock, RecommendationAnalysis, GlobalAlert } from "./types";
import { mockGlobalAlerts } from "./data/mockAlerts";

export default function App() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState<string>("VBL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterMode, setFilterMode] = useState<"ALL" | "WATCHLIST">("ALL");
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [globalAlerts] = useState<GlobalAlert[]>(mockGlobalAlerts);
  
  // Recommendation state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisProgress, setAnalysisProgress] = useState<string>("");
  const [recommendationResult, setRecommendationResult] = useState<RecommendationAnalysis | null>(null);
  const [recommendationHistory, setRecommendationHistory] = useState<Record<string, RecommendationAnalysis>>({});
  
  // Tabs for Gemini analysis detail
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<"fii_dii" | "fundamentals" | "technicals" | "macro">("fii_dii");

  // Quick Add suggestions state
  const [quickAddQuery, setQuickAddQuery] = useState<string>("");
  const [quickAddSuggestions, setQuickAddSuggestions] = useState<{ symbol: string; name: string; exchange: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState<number>(-1);
  const [isAddingStock, setIsAddingStock] = useState<boolean>(false);
  const [quickAddError, setQuickAddError] = useState<string>("");

  // News state
  const [stockNews, setStockNews] = useState<any[]>([]);
  const [isNewsLoading, setIsNewsLoading] = useState<boolean>(false);
  const [newsError, setNewsError] = useState<string>("");

  // Insights state
  const [stockInsights, setStockInsights] = useState<any>(null);
  const [isInsightsLoading, setIsInsightsLoading] = useState<boolean>(false);

  // Chart timeframe state
  const [chartRange, setChartRange] = useState<string>("1M");
  const [chartData, setChartData] = useState<any[]>([]);
  const [isChartLoading, setIsChartLoading] = useState<boolean>(false);

  // Fetch chart data when selectedSymbol or chartRange changes
  useEffect(() => {
    if (!selectedSymbol) return;
    const fetchChartData = async () => {
      setIsChartLoading(true);
      try {
        const res = await fetch(`/api/stocks/${selectedSymbol}/chart?range=${chartRange}`);
        if (res.ok) {
          const data = await res.json();
          setChartData(data);
        }
      } catch (err) {
        console.error("Failed to fetch chart data:", err);
      } finally {
        setIsChartLoading(false);
      }
    };
    fetchChartData();
  }, [selectedSymbol, chartRange]);

  // Fetch news for the selected stock
  useEffect(() => {
    if (!selectedSymbol) return;

    const fetchNews = async () => {
      setIsNewsLoading(true);
      setNewsError("");
      try {
        const res = await fetch(`/api/stocks/${selectedSymbol}/news`);
        if (res.ok) {
          const data = await res.json();
          setStockNews(data);
        } else {
          const errorData = await res.json();
          setNewsError(errorData.error || "Failed to fetch stock news");
          setStockNews([]);
        }
      } catch (err) {
        console.error("Failed to fetch stock news:", err);
        setNewsError("Network error occurred while fetching news");
        setStockNews([]);
      } finally {
        setIsNewsLoading(false);
      }
    };

    const fetchInsights = async () => {
      setIsInsightsLoading(true);
      try {
        const res = await fetch(`/api/stocks/${selectedSymbol}/insights`);
        if (res.ok) {
          const data = await res.json();
          setStockInsights(data);
        }
      } catch (err) {
        console.error("Failed to fetch stock insights:", err);
      } finally {
        setIsInsightsLoading(false);
      }
    };

    fetchNews();
    fetchInsights();
  }, [selectedSymbol]);

  // Fetch fresh real-time stock quote from Yahoo whenever selectedSymbol changes
  useEffect(() => {
    if (!selectedSymbol) return;
    const fetchFreshQuote = async () => {
      try {
        const res = await fetch(`/api/stocks/${selectedSymbol}`);
        if (res.ok) {
          const freshStock = await res.json();
          setStocks((prev) => {
            return prev.map((s) => s.symbol === freshStock.symbol ? freshStock : s);
          });
        }
      } catch (err) {
        console.error("Failed to fetch fresh stock quote on selection:", err);
      }
    };
    fetchFreshQuote();
  }, [selectedSymbol]);

  useEffect(() => {
    if (quickAddQuery.trim().length < 2) {
      setQuickAddSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search-suggestions?q=${encodeURIComponent(quickAddQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setQuickAddSuggestions(data);
        }
      } catch (err) {
        console.error("Error fetching suggestions:", err);
      }
    }, 250);

    return () => clearTimeout(delayDebounceFn);
  }, [quickAddQuery]);

  const handleAddStock = async (symbolToFetch: string) => {
    if (!symbolToFetch) return;
    setIsAddingStock(true);
    setQuickAddError("");
    try {
      const res = await fetch("/api/stocks/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: symbolToFetch })
      });
      if (res.ok) {
        const newStock = await res.json();
        setStocks(prev => {
          if (prev.some(s => s.symbol === newStock.symbol)) return prev;
          return [...prev, newStock];
        });
        setSelectedSymbol(newStock.symbol);
        setRecommendationResult(null);
        setQuickAddQuery("");
        setShowSuggestions(false);
      } else {
        setQuickAddError("Failed to add stock.");
      }
    } catch (err) {
      console.error("Error adding symbol:", err);
      setQuickAddError("Failed to add stock.");
    } finally {
      setIsAddingStock(false);
    }
  };

  // Fetch stocks from API on load
  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const res = await fetch("/api/stocks");
        if (res.ok) {
          const data = await res.json();
          setStocks(data);
        }
      } catch (err) {
        console.error("Failed to fetch initial stocks:", err);
      }
    };
    
    fetchStocks();
    
    // Periodically update cached list prices from the server
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/stocks");
        if (res.ok) {
          const data = await res.json();
          setStocks(data);
        }
      } catch (err) {
        console.error("Error background update:", err);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Load and save Watchlist in SQLite (falling back to LocalStorage)
  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        const res = await fetch("/api/watchlist");
        if (res.ok) {
          const data = await res.json();
          setWatchlist(data);
          localStorage.setItem("watchlist_symbols", JSON.stringify(data));
        } else {
          throw new Error("Failed to load backend watchlist");
        }
      } catch (err) {
        console.log("Using local storage fallback for watchlist:", err);
        const saved = localStorage.getItem("watchlist_symbols");
        if (saved) {
          try {
            setWatchlist(JSON.parse(saved));
          } catch (e) {
            setWatchlist(["VBL", "TITAN", "DIXON"]);
          }
        } else {
          const defaultList = ["VBL", "TITAN", "DIXON"];
          setWatchlist(defaultList);
          localStorage.setItem("watchlist_symbols", JSON.stringify(defaultList));
        }
      }
    };
    fetchWatchlist();
  }, []);

  const toggleWatchlist = async (symbol: string) => {
    // Optimistically update frontend state
    let updated: string[];
    if (watchlist.includes(symbol)) {
      updated = watchlist.filter((s) => s !== symbol);
    } else {
      updated = [...watchlist, symbol];
    }
    setWatchlist(updated);
    localStorage.setItem("watchlist_symbols", JSON.stringify(updated));

    // Persist to server SQLite database
    try {
      const res = await fetch("/api/watchlist/toggle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ symbol }),
      });
      if (res.ok) {
        const serverWatchlist = await res.json();
        setWatchlist(serverWatchlist);
        localStorage.setItem("watchlist_symbols", JSON.stringify(serverWatchlist));
      }
    } catch (err) {
      console.error("Failed to sync watchlist toggle with SQLite:", err);
    }
  };

  const getActiveStock = (): Stock | undefined => {
    return stocks.find((s) => s.symbol === selectedSymbol);
  };

  const activeStock = getActiveStock();

  // Run Recommendation Analysis via Gemini
  const handleRunAnalysis = async (symbol: string) => {
    if (!symbol) return;
    setIsAnalyzing(true);
    setRecommendationResult(null);
    
    const logs = [
      "Securing connection to Indian market indices...",
      "Initiating real-time web search for NSE regulatory corporate updates...",
      "Analyzing FII and DII transactional indices & capital momentum...",
      "Reviewing latest quarterly earnings statements & margins...",
      "Assessing global crude prices & geopolitical tensions...",
      "Synthesizing data with SEBI-grade criteria...",
      "Finalizing investment recommendation and generating forward target price..."
    ];

    // Trigger visual step logs
    let i = 0;
    setAnalysisProgress(logs[0]);
    const progressInterval = setInterval(() => {
      if (i < logs.length - 1) {
        i++;
        setAnalysisProgress(logs[i]);
      }
    }, 1800);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol })
      });
      
      clearInterval(progressInterval);
      
      if (res.ok) {
        const data: RecommendationAnalysis = await res.json();
        setRecommendationResult(data);
        // Store in local symbol history for instant toggle back and forth
        setRecommendationHistory(prev => ({
          ...prev,
          [symbol]: data
        }));
      } else {
        throw new Error("Analysis failed");
      }
    } catch (err) {
      console.error(err);
      clearInterval(progressInterval);
      setAnalysisProgress("Could not generate recommendation. Please ensure Gemini API configuration is correct.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Switch stocks instantly and auto-retrieve its analyzed state if already run
  const handleSelectStock = (symbol: string) => {
    setSelectedSymbol(symbol);
    if (recommendationHistory[symbol]) {
      setRecommendationResult(recommendationHistory[symbol]);
    } else {
      setRecommendationResult(null);
    }
  };

  // Determine if active stock is affected by a global alert
  const getRelevantGlobalAlerts = (stock: Stock | undefined): GlobalAlert[] => {
    if (!stock) return [];
    return globalAlerts.filter((alert) => {
      const sector = alert.sectorAffected.toLowerCase();
      const sName = stock.sector.toLowerCase();
      const sSym = stock.symbol.toLowerCase();
      
      // Match sector triggers or explicit keywords
      if (sector.includes("energy") && sName.includes("energy")) return true;
      if (sector.includes("it") && sName.includes("it")) return true;
      if (sector.includes("banking") && sName.includes("banking")) return true;
      if (sector.includes("infrastructure") && sName.includes("infrastructure")) return true;
      if (sector.includes("fmcg") && sName.includes("fmcg")) return true;
      if (sSym === "RELIANCE" && (sector.includes("energy") || sector.includes("conglomerate"))) return true;
      return false;
    });
  };

  const relevantAlerts = getRelevantGlobalAlerts(activeStock);

  // Filter stock catalog
  const filteredStocks = stocks.filter((s) => {
    const matchesSearch = s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.sector.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterMode === "WATCHLIST") {
      return matchesSearch && watchlist.includes(s.symbol);
    }
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-teal-100 flex flex-col antialiased">
      {/* Top Professional Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-md shadow-teal-100">
              <TrendingUp className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">Chanakya Equity Intel</h1>
                <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase rounded-full bg-teal-50 text-teal-700 border border-teal-200">Indian Markets</span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Long-Term Wealth Compounder Dashboard & SEBI-Grade AI Advisor</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search symbol, company, sector..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all placeholder:text-slate-400 text-slate-900"
              />
            </div>
            
            <div className="text-right hidden lg:block">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Live Connection</p>
              <div className="flex items-center gap-1.5 justify-end">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-mono font-bold text-slate-600">NSE / BSE Live Feed</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Global & Corporate Alert Centre */}
      <section className="bg-slate-900 text-white py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center gap-3 overflow-hidden whitespace-nowrap">
          <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider shrink-0 bg-slate-800 px-2.5 py-0.5 rounded-md border border-amber-500/20">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Macro Alert Center</span>
          </div>
          <div className="w-full relative overflow-hidden h-5 text-xs text-slate-300">
            <div className="animate-[marquee_35s_linear_infinite] inline-block pl-4">
              {globalAlerts.map((alert, idx) => (
                <span key={alert.id} className="inline-flex items-center mr-12">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mr-2 inline-block" />
                  <strong className="text-white font-semibold mr-1">{alert.title}:</strong>
                  <span className="text-slate-300">{alert.description}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Layout Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
        
        {/* Left Column - Stock Catalog & Watchlist Filter (3 Cols) */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col gap-4">
            
            {/* Quick Add NSE Symbol Form with suggestions dropdown */}
            <div className="flex flex-col gap-1.5 pb-2 border-b border-slate-100 relative">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quick Add NSE Symbol</span>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const symbolValue = quickAddQuery.toUpperCase().trim();
                if (!symbolValue) return;
                handleAddStock(symbolValue);
              }} className="flex gap-2 relative">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search name or ticker..."
                    value={quickAddQuery}
                    onChange={(e) => {
                      setQuickAddQuery(e.target.value);
                      setShowSuggestions(true);
                      setActiveSuggestionIndex(-1);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setActiveSuggestionIndex(prev => 
                          prev < quickAddSuggestions.length - 1 ? prev + 1 : prev
                        );
                      } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        setActiveSuggestionIndex(prev => prev > 0 ? prev - 1 : -1);
                      } else if (e.key === "Enter") {
                        if (activeSuggestionIndex >= 0 && activeSuggestionIndex < quickAddSuggestions.length) {
                          e.preventDefault();
                          const selected = quickAddSuggestions[activeSuggestionIndex];
                          handleAddStock(selected.symbol);
                        }
                      } else if (e.key === "Escape") {
                        setShowSuggestions(false);
                      }
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-slate-900 placeholder:text-slate-400 font-medium"
                  />
                  
                  {/* Suggestions Dropdown */}
                  {showSuggestions && quickAddSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50 max-h-56 overflow-y-auto py-1">
                      {quickAddSuggestions.map((suggestion, idx) => {
                        const isHighlighted = idx === activeSuggestionIndex;
                        const strippedSymbol = suggestion.symbol.replace(/\.(NS|BO)$/, "");
                        return (
                          <div
                            key={suggestion.symbol}
                            onMouseDown={() => handleAddStock(suggestion.symbol)}
                            onMouseEnter={() => setActiveSuggestionIndex(idx)}
                            className={`px-3 py-1.5 text-left cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                              isHighlighted ? "bg-teal-50 text-teal-950" : "hover:bg-slate-50 text-slate-700"
                            }`}
                          >
                            <div className="flex flex-col overflow-hidden">
                              <span className="font-mono font-extrabold text-xs text-slate-900">
                                {strippedSymbol}
                                {suggestion.exchange && (
                                  <span className="ml-1 px-1 py-0.2 text-[8px] font-bold text-slate-400 border border-slate-200 rounded uppercase">
                                    {suggestion.exchange.replace("NSI", "NSE")}
                                  </span>
                                )}
                              </span>
                              <span className="text-[10px] text-slate-400 truncate font-medium">
                                {suggestion.name}
                              </span>
                            </div>
                            <span className="text-[10px] text-teal-600 font-bold shrink-0">+ Add</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Loading Indicator */}
                  {isAddingStock && (
                    <div className="absolute right-2.5 top-2.5 flex items-center justify-center">
                      <div className="w-3.5 h-3.5 border-2 border-teal-600/20 border-t-teal-600 rounded-full animate-spin" />
                    </div>
                  )}
                </div>
                
                <button
                  type="submit"
                  disabled={isAddingStock}
                  className="px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  {isAddingStock ? "..." : "+ Add"}
                </button>
              </form>

              {quickAddError && (
                <span className="text-[9px] text-rose-500 font-medium pl-0.5">{quickAddError}</span>
              )}
            </div>

            {/* Filter mode switcher */}
            <div className="flex p-0.5 bg-slate-100 rounded-lg">
              <button
                onClick={() => setFilterMode("ALL")}
                className={`flex-1 text-center py-1.5 text-xs font-semibold rounded-md transition-all ${
                  filterMode === "ALL" 
                    ? "bg-white text-slate-900 shadow-xs" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                All Stocks ({stocks.length})
              </button>
              <button
                onClick={() => setFilterMode("WATCHLIST")}
                className={`flex-1 text-center py-1.5 text-xs font-semibold rounded-md transition-all flex items-center justify-center gap-1 ${
                  filterMode === "WATCHLIST" 
                    ? "bg-white text-slate-900 shadow-xs" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${filterMode === "WATCHLIST" ? "fill-amber-400 text-amber-500" : ""}`} />
                Watchlist ({watchlist.length})
              </button>
            </div>

            {/* Catalog List */}
            <div className="flex flex-col gap-2 overflow-y-auto max-h-[580px] pr-1">
              <AnimatePresence mode="popLayout">
                {filteredStocks.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="py-8 px-4 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50"
                  >
                    <p className="text-xs text-slate-500 font-bold">No match found for "{searchQuery}"</p>
                    <p className="text-[10px] text-slate-400 mt-1">You can dynamically add this as a new NSE stock!</p>
                    <button
                      onClick={async () => {
                        const symbolValue = searchQuery.toUpperCase().trim();
                        try {
                          const res = await fetch("/api/stocks/add", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ symbol: symbolValue })
                          });
                          if (res.ok) {
                            const newStock = await res.json();
                            setStocks(prev => {
                              if (prev.some(s => s.symbol === newStock.symbol)) return prev;
                              return [...prev, newStock];
                            });
                            setSelectedSymbol(newStock.symbol);
                            setRecommendationResult(null);
                            setSearchQuery("");
                          }
                        } catch (err) {
                          console.error("Error adding symbol:", err);
                        }
                      }}
                      className="mt-3 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-extrabold rounded-lg transition-colors cursor-pointer w-full"
                    >
                      + Add "{searchQuery.toUpperCase()}" to NSE Catalog
                    </button>
                  </motion.div>
                ) : (
                  filteredStocks.map((stock) => {
                    const isSelected = stock.symbol === selectedSymbol;
                    const isWatchlisted = watchlist.includes(stock.symbol);
                    const isPositive = stock.change >= 0;

                    return (
                      <motion.div
                        key={stock.symbol}
                        layout
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        onClick={() => handleSelectStock(stock.symbol)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 group relative ${
                          isSelected 
                            ? "bg-teal-50/70 border-teal-500/40 shadow-xs" 
                            : "bg-white border-slate-200 hover:bg-slate-50/80"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-extrabold text-sm tracking-tight text-slate-900 group-hover:text-teal-600 transition-colors">
                                {stock.symbol}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400 truncate max-w-[100px]">
                                {stock.sector}
                              </span>
                            </div>
                            <h3 className="text-xs font-semibold text-slate-600 truncate max-w-[160px] mt-0.5">
                              {stock.name}
                            </h3>
                          </div>
                          
                          {/* Watchlist toggle */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWatchlist(stock.symbol);
                            }}
                            className="p-1 rounded-md hover:bg-slate-100 transition-colors"
                          >
                            <Star className={`w-4 h-4 transition-transform active:scale-75 ${
                              isWatchlisted 
                                ? "fill-amber-400 text-amber-500" 
                                : "text-slate-300 hover:text-slate-500"
                            }`} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-dashed border-slate-100 mt-1">
                          <span className="font-mono font-bold text-sm text-slate-900">
                            ₹{stock.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </span>
                          <span className={`inline-flex items-center gap-0.5 text-xs font-bold font-mono px-1.5 py-0.5 rounded ${
                            isPositive ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"
                          }`}>
                            {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                            {isPositive ? "+" : ""}{stock.changePercent}%
                          </span>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
            
          </div>
        </div>

        {/* Middle Columns - Stock Detail, Metrics & Interactive Charts (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {activeStock ? (
            <div className="flex flex-col gap-5">
              
              {/* Core Stock Banner */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2 py-0.5 rounded">
                      {activeStock.sector}
                    </span>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-1.5 flex items-center gap-2">
                      {activeStock.name}
                      <span className="font-mono text-base font-semibold text-slate-400">({activeStock.symbol})</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{activeStock.description}</p>
                    
                    {/* Explicit Watchlist Button */}
                    <div className="mt-3">
                      <button
                        onClick={() => toggleWatchlist(activeStock.symbol)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                          watchlist.includes(activeStock.symbol)
                            ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100/80"
                            : "bg-teal-50/50 border-teal-200/50 text-teal-700 hover:bg-teal-50/80"
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${watchlist.includes(activeStock.symbol) ? "fill-amber-400 text-amber-500" : "text-teal-500"}`} />
                        {watchlist.includes(activeStock.symbol) ? "★ In Watchlist (Click to Remove)" : "☆ Add to Watchlist"}
                      </button>
                    </div>
                  </div>
                  
                  <div className="sm:text-right shrink-0">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Market Value</p>
                    <div className="text-2xl font-mono font-extrabold text-slate-900">
                      ₹{activeStock.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </div>
                    <span className={`inline-flex items-center gap-0.5 text-xs font-extrabold font-mono px-2 py-0.5 rounded mt-1 ${
                      activeStock.change >= 0 ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"
                    }`}>
                      {activeStock.change >= 0 ? "+" : ""}{activeStock.changePercent}% Today
                    </span>
                  </div>
                </div>

                {/* Interactive Timeframe Trend Chart */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 relative flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Historical Price Trend (INR)</p>
                      <h4 className="text-xs font-bold text-slate-700 mt-0.5">
                        {activeStock.name} ({activeStock.symbol}) • {chartRange}
                      </h4>
                    </div>
                    
                    {/* Timeframe selector buttons */}
                    <div className="flex items-center gap-1 bg-slate-200/60 p-0.5 rounded-lg w-fit">
                      {["1D", "1W", "1M", "1Y", "5Y", "ALL"].map((r) => (
                        <button
                          key={r}
                          onClick={() => setChartRange(r)}
                          className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                            chartRange === r
                              ? "bg-teal-600 text-white shadow-xs"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-300/30"
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="h-60 w-full relative">
                    {isChartLoading && (
                      <div className="absolute inset-0 bg-slate-50/85 backdrop-blur-xs flex items-center justify-center z-10 rounded-xl">
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-6 h-6 border-2 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-[10px] font-bold text-teal-700">Loading chart...</span>
                        </div>
                      </div>
                    )}
                    
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={chartData.length > 0 ? chartData : activeStock.history}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis 
                          dataKey="date" 
                          tickLine={false} 
                          axisLine={false} 
                          tick={{ fontSize: 9, fill: "#94a3b8" }} 
                        />
                        <YAxis 
                          domain={["auto", "auto"]}
                          tickLine={false} 
                          axisLine={false} 
                          tick={{ fontSize: 9, fill: "#94a3b8" }}
                          tickFormatter={(val) => `₹${val.toLocaleString()}`}
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: "#0f172a", borderRadius: "8px", border: "none", color: "#fff" }}
                          labelStyle={{ color: "#94a3b8", fontSize: "10px", fontWeight: "600" }}
                          itemStyle={{ color: "#2dd4bf", fontSize: "12px", fontWeight: "bold" }}
                          formatter={(value) => [`₹${parseFloat(value as string).toLocaleString()}`, "Price"]}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="price" 
                          stroke="#0d9488" 
                          strokeWidth={2} 
                          fillOpacity={1} 
                          fill="url(#colorPrice)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Specific Alert Map for the active Stock (Requested by User) */}
              <AnimatePresence>
                {relevantAlerts.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 flex gap-3.5 items-start shadow-xs"
                  >
                    <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800">Macro Event Risk Mapping</h4>
                      <div className="flex flex-col gap-2 mt-2">
                        {relevantAlerts.map((alert) => (
                          <div key={alert.id} className="text-xs">
                            <span className="font-bold underline text-amber-950 block">{alert.title}</span>
                            <p className="text-amber-950/80 mt-0.5 leading-relaxed">{alert.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Fundamental Metrics Dashboard */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <BookOpen className="w-4.5 h-4.5 text-teal-600" />
                  <h3 className="text-sm font-bold tracking-tight text-slate-900">Key Valuation & Fundamentals</h3>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Company P/E</p>
                    <p className="text-sm font-bold text-slate-800 mt-1 font-mono">{activeStock.peRatio}x</p>
                    <span className="text-[9px] text-slate-400">Sector avg: {activeStock.industryPe}x</span>
                  </div>
                  
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Debt to Equity</p>
                    <p className="text-sm font-bold text-slate-800 mt-1 font-mono">{activeStock.debtToEquity}</p>
                    <span className={`text-[9px] font-bold ${activeStock.debtToEquity < 0.5 ? "text-emerald-600" : "text-amber-600"}`}>
                      {activeStock.debtToEquity < 0.5 ? "Conservative" : "Leveraged"}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Return on Equity</p>
                    <p className="text-sm font-bold text-slate-800 mt-1 font-mono">{activeStock.roe}%</p>
                    <span className="text-[9px] text-slate-400">EPS: ₹{activeStock.eps}</span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Revenue Growth</p>
                    <p className="text-sm font-bold text-emerald-600 mt-1 font-mono">+{activeStock.revenueGrowthYoy}%</p>
                    <span className="text-[9px] text-slate-400">YoY Expansion</span>
                  </div>
                </div>

                {/* Institutional holdings block */}
                <div className="mt-2 bg-teal-50/20 border border-teal-500/10 rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                      <UserCheck className="w-4 h-4 text-teal-600" />
                      Institutional Investor Capital Allocation
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">Latest Quarter filings</span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-500">Foreign Portfolio Investors (FIIs)</span>
                        <span className="font-bold font-mono text-slate-800">{activeStock.fiiHolding}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div className="bg-teal-600 h-full rounded-full" style={{ width: `${activeStock.fiiHolding}%` }} />
                      </div>
                      <div className="flex justify-between text-[9px] font-bold mt-1">
                        <span className="text-slate-400">Activity Trend</span>
                        <span className={`uppercase font-bold ${
                          activeStock.fiiTrend === "BUYING" ? "text-emerald-600" : activeStock.fiiTrend === "SELLING" ? "text-rose-600" : "text-slate-500"
                        }`}>{activeStock.fiiTrend}</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-500">Domestic Institutions (DIIs)</span>
                        <span className="font-bold font-mono text-slate-800">{activeStock.diiHolding}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${activeStock.diiHolding}%` }} />
                      </div>
                      <div className="flex justify-between text-[9px] font-bold mt-1">
                        <span className="text-slate-400">Activity Trend</span>
                        <span className={`uppercase font-bold ${
                          activeStock.diiTrend === "BUYING" ? "text-emerald-600" : activeStock.diiTrend === "SELLING" ? "text-rose-600" : "text-slate-500"
                        }`}>{activeStock.diiTrend}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Technical Indicators Summary */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Activity className="w-4.5 h-4.5 text-teal-600" />
                  <h3 className="text-sm font-bold tracking-tight text-slate-900">Technical Indicators Setup</h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                    <span className="text-[10px] font-bold uppercase text-slate-400">RSI Indicator</span>
                    <span className="text-base font-extrabold text-slate-800 font-mono mt-1">{activeStock.rsi}</span>
                    <span className={`text-[10px] font-bold uppercase ${
                      activeStock.rsi > 70 ? "text-rose-600" : activeStock.rsi < 35 ? "text-emerald-600" : "text-teal-600"
                    }`}>
                      {activeStock.rsi > 70 ? "Overbought" : activeStock.rsi < 35 ? "Oversold" : "Neutral Growth"}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                    <span className="text-[10px] font-bold uppercase text-slate-400">SMA Cross</span>
                    <span className="text-xs font-bold text-slate-800 mt-1">
                      ₹{activeStock.sma50.toLocaleString()} <span className="text-slate-400 text-[10px]">vs</span> ₹{activeStock.sma200.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-bold uppercase">Golden Cross Crossover</span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                    <span className="text-[10px] font-bold uppercase text-slate-400">MACD Histogram</span>
                    <span className="text-xs font-bold text-slate-800 font-mono mt-1">Hist: {activeStock.macdHist}</span>
                    <span className="text-[10px] text-teal-600 font-bold uppercase">Positive Momentum</span>
                  </div>
                </div>
              </div>

              {/* Corporate Events timeline */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Calendar className="w-4.5 h-4.5 text-teal-600" />
                  <h3 className="text-sm font-bold tracking-tight text-slate-900">Corporate Events & Dividends</h3>
                </div>
                
                <div className="flex flex-col gap-4">
                  {activeStock.corporateEvents && activeStock.corporateEvents.length > 0 ? activeStock.corporateEvents.map((ev, index) => (
                    <div key={index} className="flex gap-3 relative">
                      <div className="flex flex-col items-center shrink-0">
                        <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center text-xs font-bold">
                          {ev.date.split("-")[2]}
                        </div>
                        {index !== activeStock.corporateEvents.length - 1 && (
                          <div className="w-0.5 flex-1 bg-slate-100 my-1" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-400 font-mono">{ev.date}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold uppercase border ${
                            ev.impact === "High" ? "bg-rose-50 text-rose-700 border-rose-200/50" : ev.impact === "Medium" ? "bg-amber-50 text-amber-700 border-amber-200/50" : "bg-slate-50 text-slate-700 border-slate-200/50"
                          }`}>{ev.impact} Impact</span>
                          {ev.sentiment && (
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold uppercase border flex items-center gap-0.5 ${
                              ev.sentiment === "+ve" ? "bg-emerald-50 text-emerald-700 border-emerald-200/50" : ev.sentiment === "-ve" ? "bg-rose-50 text-rose-700 border-rose-200/50" : "bg-slate-50 text-slate-600 border-slate-200/50"
                            }`}>
                              {ev.sentiment === "+ve" ? "▲ Positive" : ev.sentiment === "-ve" ? "▼ Negative" : "● Neutral"}
                            </span>
                          )}
                        </div>
                        <h4 className="text-xs font-bold text-slate-800 mt-1">{ev.title}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{ev.description}</p>
                        {ev.explanation && (
                          <div className="mt-1.5 bg-slate-50/60 border-l-2 border-teal-500/50 pl-2.5 py-1 text-[11px] text-slate-600 rounded-r-md">
                            <span className="font-bold text-slate-700 text-[10px] uppercase tracking-wider block">Impact Explanation:</span>
                            {ev.explanation}
                          </div>
                        )}
                      </div>
                    </div>
                  )) : (
                    <div className="text-xs text-slate-500 py-2 italic">No recent significant corporate events identified.</div>
                  )}
                </div>
              </div>

              {/* Market Insights & Recommendations Section */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-4.5 h-4.5 text-teal-600" />
                    <h3 className="text-sm font-bold tracking-tight text-slate-900">Market Insights & Peer Recommendations</h3>
                  </div>
                  {isInsightsLoading && (
                    <span className="text-[10px] text-slate-400 animate-pulse flex items-center gap-1 font-medium">
                      <RefreshCw className="w-3 h-3 animate-spin text-teal-600" /> Fetching...
                    </span>
                  )}
                </div>

                {isInsightsLoading ? (
                  <div className="flex flex-col gap-4">
                    <div className="h-4 bg-slate-100 rounded w-3/4 animate-pulse" />
                    <div className="h-4 bg-slate-100 rounded w-1/2 animate-pulse" />
                    <div className="h-10 bg-slate-50 rounded animate-pulse" />
                  </div>
                ) : stockInsights ? (
                  <div className="flex flex-col gap-5">
                    {/* Key Fundamentals */}
                    {stockInsights.fundamentals && stockInsights.fundamentals.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                          <BulletIcon className="w-3 h-3 text-slate-400" />
                          Recent Fundamentals
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {(() => {
                            const latest = stockInsights.fundamentals[stockInsights.fundamentals.length - 1];
                            const metrics = [
                              { label: 'Revenue', value: latest.totalRevenue, format: 'currency' },
                              { label: 'Net Income', value: latest.netIncome, format: 'currency' },
                              { label: 'EBITDA', value: latest.EBITDA, format: 'currency' },
                              { label: 'Basic EPS', value: latest.basicEPS, format: 'number' }
                            ].filter(m => m.value !== undefined);
                            
                            return metrics.map((metric, i) => (
                              <div key={i} className="flex flex-col p-2 bg-slate-50 border border-slate-100 rounded">
                                <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">{metric.label}</span>
                                <span className="text-sm font-bold text-slate-900 mt-0.5">
                                  {metric.format === 'currency' 
                                    ? `₹${(metric.value / 10000000).toFixed(2)} Cr` 
                                    : metric.value.toFixed(2)}
                                </span>
                              </div>
                            ));
                          })()}
                        </div>
                      </div>
                    )}

                    {/* Key Developments */}
                    {stockInsights.insights && stockInsights.insights.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Significant Developments</h4>
                        <div className="flex flex-col gap-2">
                          {stockInsights.insights.slice(0, 3).map((insight: any, i: number) => (
                            <div key={i} className="flex gap-2 items-start bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                              <div className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                              <div className="flex flex-col">
                                <span className="text-xs text-slate-800 font-medium leading-relaxed">{insight.headline}</span>
                                {insight.date && <span className="text-[10px] text-slate-500 mt-0.5">{new Date(insight.date).toLocaleDateString()}</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Peer Recommendations */}
                    {stockInsights.recommendations && stockInsights.recommendations.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                          <Users className="w-3 h-3 text-slate-400" />
                          Recommended Peers
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {stockInsights.recommendations.slice(0, 4).map((rec: any, i: number) => (
                            <div key={i} className="px-2.5 py-1.5 bg-white border border-slate-200 rounded shadow-sm flex items-center gap-2 cursor-pointer hover:border-teal-300 hover:bg-teal-50 transition-colors" onClick={() => handleSelectStock(rec.symbol.replace(/\.NS$/, ''))}>
                              <span className="text-xs font-bold text-slate-800">{rec.symbol.replace(/\.NS$/, '')}</span>
                              <span className="text-[10px] font-mono text-teal-600 bg-teal-100/50 px-1 rounded">{(rec.score * 100).toFixed(0)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {!stockInsights.insights?.length && !stockInsights.recommendations?.length && (
                      <div className="text-xs text-slate-500 py-2 italic">No insights or peer recommendations available at the moment.</div>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 py-2 italic">No insights available.</div>
                )}
              </div>

              {/* Recent News & AI Sentiment Section */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4.5 h-4.5 text-teal-600" />
                    <h3 className="text-sm font-bold tracking-tight text-slate-900">Recent News & Sentiment Impact</h3>
                  </div>
                  {isNewsLoading && (
                    <span className="text-[10px] text-slate-400 animate-pulse flex items-center gap-1 font-medium">
                      <RefreshCw className="w-3 h-3 animate-spin text-teal-600" /> Analyzing...
                    </span>
                  )}
                </div>

                {isNewsLoading ? (
                  <div className="flex flex-col gap-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex flex-col gap-2 animate-pulse">
                        <div className="flex gap-2 items-center">
                          <div className="h-3 w-20 bg-slate-100 rounded" />
                          <div className="h-3 w-12 bg-slate-100 rounded" />
                        </div>
                        <div className="h-4 bg-slate-100 rounded w-5/6" />
                        <div className="h-10 bg-slate-50/50 rounded border-l-2 border-slate-150 pl-2" />
                      </div>
                    ))}
                  </div>
                ) : newsError ? (
                  <div className="p-4 rounded border border-rose-100 bg-rose-50 text-rose-600 text-sm flex items-center gap-2">
                    <span className="font-semibold">Error:</span> {newsError}
                  </div>
                ) : stockNews && stockNews.length > 0 ? (
                  <div className="flex flex-col gap-5">
                    {stockNews.map((news, index) => (
                      <div key={index} className="flex flex-col gap-1.5 border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-bold text-slate-400 font-mono uppercase">
                            {news.publisher || "Financial News"}
                          </span>
                          <span className="text-[10px] text-slate-300 font-mono">•</span>
                          <span className="text-[10px] font-bold text-slate-400 font-mono">
                            {news.date}
                          </span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold uppercase border flex items-center gap-0.5 ml-auto ${
                            news.sentiment === "+ve" ? "bg-emerald-50 text-emerald-700 border-emerald-200/50" : news.sentiment === "-ve" ? "bg-rose-50 text-rose-700 border-rose-200/50" : "bg-slate-50 text-slate-600 border-slate-200/50"
                          }`}>
                            {news.sentiment === "+ve" ? "▲ Positive Impact" : news.sentiment === "-ve" ? "▼ Negative Impact" : "● Neutral Impact"}
                          </span>
                        </div>
                        
                        <a 
                          href={news.link || "#"} 
                          target="_blank" 
                          referrerPolicy="no-referrer"
                          rel="noopener noreferrer"
                          className="group inline-flex items-start gap-1 text-xs font-bold text-slate-800 hover:text-teal-600 transition-colors leading-snug"
                        >
                          {news.title}
                          <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-teal-600 shrink-0 mt-0.5" />
                        </a>

                        {news.explanation && (
                          <div className={`mt-1 bg-slate-50/60 border-l-2 pl-2.5 py-1.5 text-[11px] text-slate-600 rounded-r-md ${
                            news.sentiment === "+ve" ? "border-emerald-500/50" : news.sentiment === "-ve" ? "border-rose-500/50" : "border-slate-300"
                          }`}>
                            <span className="font-bold text-slate-700 text-[10px] uppercase tracking-wider block mb-0.5">Analyst Explanation:</span>
                            {news.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-xs text-slate-400">No recent news available for this ticker.</p>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <p className="text-slate-400">Select an Indian stock to view metrics and historical charting.</p>
            </div>
          )}
        </div>

        {/* Right Columns - Gemini Recommendation Engine & Live Analyst Report (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          
          {/* Analyze launcher trigger */}
          <div className="bg-gradient-to-br from-teal-900 to-slate-900 rounded-2xl p-5 text-white shadow-md shadow-slate-200/50 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1 bg-teal-500/10 border border-teal-500/20 px-2.5 py-0.5 text-[10px] font-bold text-teal-300 uppercase tracking-wider rounded-md">
                  <Sparkles className="w-3.5 h-3.5" />
                  Gemini-Engine Powered
                </span>
                <h3 className="text-lg font-bold tracking-tight text-white mt-2">Chanakya AI Recommendation</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Evaluate long-term buy/sell viability grounded in FII/DII activities, corporate announcements, crude oil benchmarks, and government policy shifts.
                </p>
              </div>
            </div>

            <button
              onClick={() => handleRunAnalysis(selectedSymbol)}
              disabled={isAnalyzing}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm ${
                isAnalyzing 
                  ? "bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed" 
                  : "bg-teal-500 text-slate-950 hover:bg-teal-400 font-extrabold hover:shadow-md hover:shadow-teal-500/15"
              }`}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-teal-400" />
                  <span>Researching Stock Indices...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Execute Smart AI Recommendation</span>
                </>
              )}
            </button>
          </div>

          {/* Analysis Report Display Container */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex-1 flex flex-col">
            
            {/* Header / Loading block */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-teal-600" />
                Live Research Dispatch
              </span>
              <span className="text-[10px] font-semibold text-slate-400">Grounding Enabled</span>
            </div>

            <div className="p-5 flex-1 flex flex-col">
              <AnimatePresence mode="wait">
                {isAnalyzing ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center py-16 text-center"
                  >
                    <div className="relative flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full border-4 border-teal-100 border-t-teal-600 animate-spin" />
                      <Sparkles className="absolute w-6 h-6 text-teal-600 animate-pulse" />
                    </div>
                    <p className="text-xs font-mono font-bold text-slate-800 mt-6 tracking-wide uppercase px-2">
                      {analysisProgress}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-2 max-w-[240px] leading-relaxed mx-auto">
                      Gemini is currently executing Google Search queries to scrap real-time NSE disclosures, macroeconomic parameters and global news.
                    </p>
                  </motion.div>
                ) : recommendationResult ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-4 flex-1"
                  >
                    
                    {/* Recommendation Verdict Card */}
                    <div className="rounded-xl border border-slate-100 p-4 bg-slate-50 flex items-center justify-between gap-4">
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Invest Verdict</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-2xl font-extrabold tracking-tight px-3 py-1 rounded-lg ${
                            recommendationResult.recommendation === "BUY" 
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50" 
                              : recommendationResult.recommendation === "SELL"
                              ? "bg-rose-50 text-rose-700 border border-rose-200/50"
                              : "bg-amber-50 text-amber-700 border border-amber-200/50"
                          }`}>
                            {recommendationResult.recommendation}
                          </span>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Conviction</span>
                            <span className="text-xs font-bold text-slate-800">{recommendationResult.conviction} Conviction</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right border-l border-slate-200 pl-4">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">12M Forward Target</span>
                        <p className="text-base font-extrabold text-slate-900 mt-1 font-mono">
                          {typeof recommendationResult.targetPrice === 'number' 
                            ? `₹${recommendationResult.targetPrice.toLocaleString("en-IN")}` 
                            : recommendationResult.targetPrice}
                        </p>
                        <span className="text-[9px] text-slate-400 block font-medium">Estimated ceiling</span>
                      </div>
                    </div>

                    {/* Navigation Tabs inside report */}
                    <div className="flex border-b border-slate-200 text-xs">
                      <button
                        onClick={() => setActiveAnalysisTab("fii_dii")}
                        className={`pb-2 px-1 font-bold border-b-2 transition-all mr-3 cursor-pointer ${
                          activeAnalysisTab === "fii_dii" 
                            ? "border-teal-600 text-teal-600" 
                            : "border-transparent text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        FII/DII Flows
                      </button>
                      <button
                        onClick={() => setActiveAnalysisTab("fundamentals")}
                        className={`pb-2 px-1 font-bold border-b-2 transition-all mr-3 cursor-pointer ${
                          activeAnalysisTab === "fundamentals" 
                            ? "border-teal-600 text-teal-600" 
                            : "border-transparent text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        Financials
                      </button>
                      <button
                        onClick={() => setActiveAnalysisTab("technicals")}
                        className={`pb-2 px-1 font-bold border-b-2 transition-all mr-3 cursor-pointer ${
                          activeAnalysisTab === "technicals" 
                            ? "border-teal-600 text-teal-600" 
                            : "border-transparent text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        Technical
                      </button>
                      <button
                        onClick={() => setActiveAnalysisTab("macro")}
                        className={`pb-2 px-1 font-bold border-b-2 transition-all cursor-pointer ${
                          activeAnalysisTab === "macro" 
                            ? "border-teal-600 text-teal-600" 
                            : "border-transparent text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        Macro Factors
                      </button>
                    </div>

                    {/* Detailed Tab text explaining buy/sell */}
                    <div className="text-xs leading-relaxed text-slate-600 flex-1 overflow-y-auto max-h-[220px] bg-slate-50/30 p-3 rounded-xl border border-slate-100">
                      {activeAnalysisTab === "fii_dii" && (
                        <div className="flex flex-col gap-2">
                          <p className="font-bold text-slate-800 flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                            FII / DII Decision Criteria Analysis:
                          </p>
                          <p className="text-slate-600 font-medium whitespace-pre-line">{recommendationResult.fiiDiiAnalysis}</p>
                        </div>
                      )}
                      
                      {activeAnalysisTab === "fundamentals" && (
                        <div className="flex flex-col gap-2">
                          <p className="font-bold text-slate-800 flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5 text-teal-600" />
                            Earnings & Fundamental Quality:
                          </p>
                          <p className="text-slate-600 font-medium whitespace-pre-line">{recommendationResult.fundamentalAnalysis}</p>
                        </div>
                      )}

                      {activeAnalysisTab === "technicals" && (
                        <div className="flex flex-col gap-2">
                          <p className="font-bold text-slate-800 flex items-center gap-1">
                            <Activity className="w-3.5 h-3.5 text-teal-600" />
                            Moving Average Crossovers & Price Action:
                          </p>
                          <p className="text-slate-600 font-medium whitespace-pre-line">{recommendationResult.technicalAnalysis}</p>
                        </div>
                      )}

                      {activeAnalysisTab === "macro" && (
                        <div className="flex flex-col gap-2">
                          <p className="font-bold text-slate-800 flex items-center gap-1">
                            <Globe className="w-3.5 h-3.5 text-teal-600" />
                            Geopolitics, Crude Oil & Union Policies:
                          </p>
                          <p className="text-slate-600 font-medium whitespace-pre-line">{recommendationResult.macroAnalysis}</p>
                        </div>
                      )}
                    </div>

                    {/* AI Investment Thesis Summary */}
                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-xs font-bold text-slate-800">Invest Thesis Summary:</p>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed bg-teal-50/30 p-2 rounded-lg border border-teal-500/10 font-medium">{recommendationResult.summary}</p>
                    </div>

                    {/* Custom alerts specific to this stock (Requested by User) */}
                    {recommendationResult.alerts && recommendationResult.alerts.length > 0 && (
                      <div className="border-t border-slate-100 pt-3">
                        <p className="text-xs font-bold text-slate-800 flex items-center gap-1 text-rose-700">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Risk Alerts generated for {recommendationResult.symbol}:
                        </p>
                        <ul className="flex flex-col gap-1.5 mt-2">
                          {recommendationResult.alerts.map((alertText, idx) => (
                            <li key={idx} className="text-[10px] text-slate-600 flex items-start gap-1">
                              <span className="text-rose-500 shrink-0 mt-0.5">•</span>
                              <span className="leading-normal font-medium">{alertText}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Grounded Web citations */}
                    {recommendationResult.sources && recommendationResult.sources.length > 0 && (
                      <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Grounding Web References</span>
                        <div className="flex flex-wrap gap-2">
                          {recommendationResult.sources.map((src, idx) => (
                            <a
                              key={idx}
                              href={src.url}
                              target="_blank"
                              rel="noreferrer"
                              referrerPolicy="no-referrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-teal-600 transition-colors"
                            >
                              <Globe className="w-3 h-3 text-slate-400" />
                              <span className="truncate max-w-[120px]">{src.title}</span>
                              <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-1 flex flex-col items-center justify-center py-16 text-center text-slate-400"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                      <Sparkles className="w-6 h-6 text-slate-400" />
                    </div>
                    <p className="text-xs font-bold text-slate-700">Ready for Stock Analysis</p>
                    <p className="text-[11px] text-slate-400 mt-1 max-w-[220px] leading-relaxed mx-auto">
                      Click the "Execute Smart AI Recommendation" button above to evaluate {selectedSymbol} with deep web intelligence and SEBI metrics.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-[10px] text-slate-400 font-medium">
          <p>© 2026 Chanakya Equity Intelligence Dashboard. Designed for long-term compounders in the Indian Stock Markets.</p>
          <p className="mt-1">Disclaimer: All generated stock assessments, FII indices, and buy/sell forecasts are powered by Gemini AI and Search Grounding tools. These do not constitute official SEBI investment advisories. Please execute secondary financial due diligence before investing.</p>
        </div>
      </footer>
    </div>
  );
}
