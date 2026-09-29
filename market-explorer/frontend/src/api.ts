import axios from "axios";

const apiBaseUrl =
    import.meta.env.VITE_API_BASE_URL
    || "/api";

const api = axios.create({
    baseURL: apiBaseUrl,
});

export interface StockPrice {
    timestamp: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export interface StockPricePage {
    content: StockPrice[];
    totalElements: number;
    totalPages: number;
    page: number;
    size: number;
}

export interface CompanySearchResult {
    symbol: string;
    name: string;
    exchange: string;
    type: string;
}

export interface MarketMetrics {
    lastPrice: number;
    dailyReturn: number;
    cumulativeReturn: number;
    volatility: number;
    annualizedVolatility: number;
    periodHigh: number;
    periodLow: number;
    averageVolume: number;
}

export interface SignalObservation {
    symbol: string;
    type: "SMA_CROSSOVER";
    direction: "BULLISH" | "BEARISH";
    timestamp: string;
    price: number;
    fastValue: number;
    slowValue: number;
}

export interface EquityPoint {
    timestamp: string;
    equity: number;
    buyAndHoldEquity: number;
}

export interface StrategyTrade {
    entryTimestamp: string;
    entryPrice: number;
    exitTimestamp: string;
    exitPrice: number;
    returnPercentage: number;
}

export interface SmaCrossoverBacktest {
    symbol: string;
    strategy: string;
    from: string;
    to: string;
    dataPoints: number;
    strategyReturn: number;
    buyAndHoldReturn: number;
    annualizedReturn: number;
    annualizedVolatility: number;
    sharpeRatio: number;
    sortinoRatio: number;
    maxDrawdown: number;
    winRate: number;
    profitFactor: number;
    turnover: number;
    exposure: number;
    tradeCount: number;
    winningTrades: number;
    losingTrades: number;
    transactionCostRate: number;
    equityCurve: EquityPoint[];
    tradeLedger: StrategyTrade[];
}

export interface ApiErrorResponse {
    timestamp?: string;
    status?: number;
    error?: string;
    message?: string;
}

export function getApiErrorMessage(
    error: unknown,
    fallback: string
): string {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
        return error.response?.data?.message
            || error.response?.data?.error
            || error.message
            || fallback;
    }

    if (error instanceof Error && error.message) {
        return error.message;
    }

    return fallback;
}

export async function getHistory(
    symbol: string,
    from: string,
    to: string,
    page = 0,
    size = 100
): Promise<StockPricePage> {

    const response = await api.get(
        `/market-data/${symbol}/history`,
        {
            params: {
                from,
                to,
                page,
                size,
            },
        }
    );

    return response.data;
}

export async function getMetrics(
    symbol: string,
    from: string,
    to: string
): Promise<MarketMetrics> {

    const response = await api.get(
        `/market-data/${symbol}/metrics`,
        {
            params: {
                from,
                to,
            },
        }
    );

    return response.data;
}

export async function getSmaCrossoverSignals(
    symbol: string,
    from: string,
    to: string
): Promise<SignalObservation[]> {
    const response = await api.get(
        `/market-data/${symbol}/signals/sma-crossover`,
        {
            params: {
                from,
                to,
            },
        }
    );

    return response.data;
}

export async function getSmaCrossoverBacktest(
    symbol: string,
    from: string,
    to: string,
    fastPeriod: number = 20,
    slowPeriod: number = 50,
    transactionCostRate: number = 0.001
): Promise<SmaCrossoverBacktest> {
    const response = await api.get(
        `/market-data/${symbol}/backtests/sma-crossover`,
        {
            params: {
                from,
                to,
                fastPeriod,
                slowPeriod,
                transactionCostRate
            },
        }
    );

    return response.data;
}

export async function searchCompanies(
    query: string
): Promise<CompanySearchResult[]> {

    const response = await api.get(
        "/companies/search",
        {
            params: {
                q: query,
            },
        }
    );

    return response.data;
}

export interface BacktestHistory {
    id: number;
    symbol: string;
    strategy: string;
    parameters: string;
    startTime: string;
    endTime: string;
    strategyReturn: number;
    buyAndHoldReturn: number;
    annualizedReturn: number;
    annualizedVolatility: number;
    sharpeRatio: number;
    sortinoRatio: number;
    maxDrawdown: number;
    tradeCount: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    profitFactor: number;
    turnover: number;
    exposure: number;
    createdAt: string;
}

export async function getBacktestHistory(
    symbol: string
): Promise<BacktestHistory[]> {
    const response = await api.get(`/market-data/${symbol}/backtests/history`);
    return response.data;
}